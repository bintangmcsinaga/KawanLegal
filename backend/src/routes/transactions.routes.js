const express = require('express');
const Transaction = require('../models/Transaction');
const Invoice = require('../models/Invoice');
const Consultation = require('../models/Consultation');
const Booking = require('../models/Booking');
const Lawyer = require('../models/Lawyer');
const { authenticate, authorize } = require('../middleware/auth');
const { createNotification, notifyAdmins } = require('../utils/notify');
const { logAdminAction } = require('../utils/audit');

const router = express.Router();

// List transactions (role-scoped)
router.get('/', authenticate, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.from || req.query.to) {
      filter.createdAt = {};
      if (req.query.from) filter.createdAt.$gte = new Date(req.query.from);
      if (req.query.to) filter.createdAt.$lte = new Date(`${req.query.to}T23:59:59`);
    }

    if (req.user.role === 'customer') {
      filter.customer = req.user._id;
    } else if (req.user.role === 'lawyer') {
      const lawyer = await Lawyer.findOne({ user: req.user._id });
      if (!lawyer) return res.json({ transactions: [] });
      filter.lawyer = lawyer._id;
    }

    const transactions = await Transaction.find(filter)
      .populate('customer', 'name email phone')
      .populate('lawyer', 'fullName professionalTitle')
      .sort({ createdAt: -1 });

    const txIds = transactions.map((t) => t._id);
    const invoices = await Invoice.find({ transaction: { $in: txIds } });
    const invMap = new Map(invoices.map((i) => [i.transaction.toString(), i]));

    const enriched = transactions.map((t) => ({
      ...t.toObject(),
      invoice: invMap.get(t._id.toString()) || null,
    }));

    res.json({ transactions: enriched });
  } catch (err) {
    next(err);
  }
});

// Get invoice detail
router.get('/invoices/:invoiceId', authenticate, async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.invoiceId)
      .populate('transaction')
      .populate('customer', 'name email phone city address')
      .populate('lawyer', 'fullName professionalTitle organization practiceLocation');
    if (!invoice) return res.status(404).json({ message: 'Invoice tidak ditemukan.' });

    const isOwner = invoice.customer._id.toString() === req.user._id.toString();
    let isLawyer = false;
    if (req.user.role === 'lawyer') {
      const l = await Lawyer.findOne({ user: req.user._id });
      isLawyer = l && l._id.toString() === invoice.lawyer._id.toString();
    }
    if (!isOwner && !isLawyer && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Akses ditolak.' });
    }

    res.json({ invoice });
  } catch (err) {
    next(err);
  }
});

// Confirm payment (local/internal confirmation — no external payment gateway required)
// Prevents double processing via status check + optional idempotencyKey
router.post('/:id/pay', authenticate, async (req, res, next) => {
  try {
    const tx = await Transaction.findById(req.params.id).populate('lawyer');
    if (!tx) return res.status(404).json({ message: 'Transaksi tidak ditemukan.' });

    const isCustomer = tx.customer.toString() === req.user._id.toString();
    if (!isCustomer && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Akses ditolak.' });
    }

    if (tx.status === 'paid') {
      const invoice = await Invoice.findOne({ transaction: tx._id });
      return res.json({ message: 'Transaksi sudah dibayar sebelumnya.', transaction: tx, invoice });
    }
    if (tx.status !== 'pending') {
      return res.status(400).json({ message: `Transaksi berstatus ${tx.status} tidak dapat dibayar.` });
    }

    const { paymentMethod = 'bank_transfer', idempotencyKey, notes = '' } = req.body;
    tx.paymentMethod = paymentMethod;
    tx.status = 'paid';
    tx.paidAt = new Date();
    tx.notes = notes || 'Konfirmasi pembayaran berhasil (mode lokal).';
    if (idempotencyKey) tx.idempotencyKey = idempotencyKey;
    await tx.save();

    const invoice = await Invoice.findOneAndUpdate(
      { transaction: tx._id },
      { status: 'paid' },
      { new: true }
    );

    if (tx.referenceType === 'consultation') {
      await Consultation.findByIdAndUpdate(tx.referenceId, { status: 'waiting_confirmation' });
    } else if (tx.referenceType === 'booking') {
      await Booking.findByIdAndUpdate(tx.referenceId, { status: 'in_progress' });
    }

    await createNotification({
      userId: tx.customer,
      type: 'payment_success',
      title: 'Pembayaran Berhasil',
      message: `Pembayaran ${tx.transactionCode} sebesar Rp ${tx.totalAmount.toLocaleString('id-ID')} telah dikonfirmasi.`,
      link: '/customer/transactions',
    });
    await createNotification({
      userId: tx.lawyer.user,
      type: 'payment_success',
      title: 'Pembayaran Klien Diterima',
      message: `Pembayaran ${tx.transactionCode} untuk ${tx.serviceName} telah lunas.`,
      link: tx.referenceType === 'consultation' ? '/lawyer/consultations' : '/lawyer/bookings',
    });
    await notifyAdmins({
      type: 'payment_success',
      title: 'Transaksi Lunas',
      message: `${tx.transactionCode} — Rp ${tx.totalAmount.toLocaleString('id-ID')}`,
      link: '/admin/transactions',
    });

    res.json({ transaction: tx, invoice });
  } catch (err) {
    next(err);
  }
});

// Admin: refund transaction
router.post('/:id/refund', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const tx = await Transaction.findById(req.params.id);
    if (!tx) return res.status(404).json({ message: 'Transaksi tidak ditemukan.' });
    if (tx.status !== 'paid') {
      return res.status(400).json({ message: 'Hanya transaksi lunas yang dapat di-refund.' });
    }
    tx.status = 'refunded';
    tx.refundedAt = new Date();
    tx.refundReason = req.body.reason || 'Pengembalian dana sesuai kebijakan.';
    await tx.save();

    await Invoice.findOneAndUpdate({ transaction: tx._id }, { status: 'refunded' });
    if (tx.referenceType === 'consultation') {
      await Consultation.findByIdAndUpdate(tx.referenceId, { status: 'refunded' });
    } else if (tx.referenceType === 'booking') {
      await Booking.findByIdAndUpdate(tx.referenceId, { status: 'cancelled' });
    }

    await logAdminAction(req, 'refund_transaction', 'Transaction', tx._id, {
      code: tx.transactionCode,
      reason: tx.refundReason,
    });
    await createNotification({
      userId: tx.customer,
      type: 'payment_refunded',
      title: 'Dana Dikembalikan',
      message: `Transaksi ${tx.transactionCode} telah diproses pengembalian dana.`,
      link: '/customer/transactions',
    });

    res.json({ transaction: tx });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
