const express = require('express');
const Booking = require('../models/Booking');
const Proposal = require('../models/Proposal');
const Lawyer = require('../models/Lawyer');
const Transaction = require('../models/Transaction');
const Invoice = require('../models/Invoice');
const Document = require('../models/Document');
const SiteSetting = require('../models/SiteSetting');
const { authenticate, authorize } = require('../middleware/auth');
const { createNotification, notifyAdmins } = require('../utils/notify');
const env = require('../config/env');

const router = express.Router();

function genCode(prefix) {
  return `${prefix}-${Date.now().toString().slice(-6)}-${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;
}

async function canAccessBooking(user, booking) {
  if (user.role === 'admin') return true;
  const custId = booking.customer._id ? booking.customer._id.toString() : booking.customer.toString();
  if (custId === user._id.toString()) return true;
  if (user.role === 'lawyer') {
    const lawyer = await Lawyer.findOne({ user: user._id });
    const lawyerId = booking.lawyer._id ? booking.lawyer._id.toString() : booking.lawyer.toString();
    return lawyer && lawyer._id.toString() === lawyerId;
  }
  return false;
}

// Create booking request (Customer)
router.post('/', authenticate, authorize('customer'), async (req, res, next) => {
  try {
    const { lawyerId, serviceId, serviceCategory, title, caseDescription, urgency, opposingParty } =
      req.body;
    if (!lawyerId || !serviceCategory || !title || !caseDescription) {
      return res.status(400).json({ message: 'Pengacara, kategori, judul, dan uraian perkara wajib diisi.' });
    }
    const lawyer = await Lawyer.findOne({
      _id: lawyerId,
      verificationStatus: 'approved',
      isPublished: true,
    });
    if (!lawyer) {
      return res.status(404).json({ message: 'Pengacara tidak ditemukan atau belum terverifikasi.' });
    }

    const booking = await Booking.create({
      bookingCode: genCode('BKG'),
      customer: req.user._id,
      lawyer: lawyer._id,
      service: serviceId || null,
      serviceCategory,
      title: title.trim(),
      caseDescription,
      urgency: urgency || 'normal',
      opposingParty: opposingParty || '',
      status: 'submitted',
    });

    await createNotification({
      userId: req.user._id,
      type: 'new_booking',
      title: 'Permintaan Jasa Hukum Terkirim',
      message: `Permintaan ${booking.bookingCode} telah dikirim ke ${lawyer.fullName} untuk peninjauan awal.`,
      link: '/customer/bookings',
    });
    await createNotification({
      userId: lawyer.user,
      type: 'new_booking',
      title: 'Permintaan Jasa Hukum Baru',
      message: `${req.user.name} mengajukan permintaan jasa "${title}" (${booking.bookingCode}).`,
      link: '/lawyer/bookings',
    });
    await notifyAdmins({
      type: 'new_booking',
      title: 'Booking Jasa Baru',
      message: `${booking.bookingCode} diajukan oleh ${req.user.name}.`,
      link: '/admin/bookings',
    });

    res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
});

// List bookings (role-scoped)
router.get('/', authenticate, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    if (req.user.role === 'customer') {
      filter.customer = req.user._id;
    } else if (req.user.role === 'lawyer') {
      const lawyer = await Lawyer.findOne({ user: req.user._id });
      if (!lawyer) return res.json({ bookings: [] });
      filter.lawyer = lawyer._id;
    }

    const bookings = await Booking.find(filter)
      .populate('customer', 'name email phone city')
      .populate('lawyer', 'fullName slug professionalTitle profilePhoto practiceLocation')
      .populate('service', 'name category')
      .sort({ createdAt: -1 });

    const ids = bookings.map((b) => b._id);
    const [proposals, txs] = await Promise.all([
      Proposal.find({ booking: { $in: ids } }).sort({ createdAt: -1 }),
      Transaction.find({ referenceType: 'booking', referenceId: { $in: ids } }),
    ]);

    const propMap = new Map();
    for (const p of proposals) {
      const k = p.booking.toString();
      if (!propMap.has(k)) propMap.set(k, []);
      propMap.get(k).push(p);
    }
    const txMap = new Map(txs.map((t) => [t.referenceId.toString(), t]));

    const enriched = bookings.map((b) => ({
      ...b.toObject(),
      proposals: propMap.get(b._id.toString()) || [],
      transaction: txMap.get(b._id.toString()) || null,
    }));

    res.json({ bookings: enriched });
  } catch (err) {
    next(err);
  }
});

// Booking detail
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customer', 'name email phone city')
      .populate('lawyer', 'fullName slug professionalTitle profilePhoto practiceLocation user')
      .populate('service', 'name category');
    if (!booking) return res.status(404).json({ message: 'Booking tidak ditemukan.' });
    const allowed = await canAccessBooking(req.user, booking);
    if (!allowed) return res.status(403).json({ message: 'Akses ditolak.' });

    const [proposals, documents, transaction] = await Promise.all([
      Proposal.find({ booking: booking._id }).sort({ createdAt: -1 }),
      Document.find({ contextType: 'booking', contextId: booking._id }).sort({ createdAt: -1 }),
      Transaction.findOne({ referenceType: 'booking', referenceId: booking._id }),
    ]);

    res.json({ booking, proposals, documents, transaction });
  } catch (err) {
    next(err);
  }
});

// Lawyer: send proposal (AC-07)
router.post('/:id/proposals', authenticate, authorize('lawyer'), async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('lawyer');
    if (!booking) return res.status(404).json({ message: 'Booking tidak ditemukan.' });
    const allowed = await canAccessBooking(req.user, booking);
    if (!allowed) return res.status(403).json({ message: 'Akses ditolak.' });

    const { scopeOfWork, deliverables = [], estimatedTimeline, totalFee, dpFee = 0, termsNote = '' } =
      req.body;
    if (!scopeOfWork || !estimatedTimeline || !totalFee) {
      return res.status(400).json({ message: 'Ruang lingkup, estimasi waktu, dan total biaya wajib diisi.' });
    }

    const proposal = await Proposal.create({
      booking: booking._id,
      lawyer: booking.lawyer._id,
      scopeOfWork,
      deliverables: Array.isArray(deliverables)
        ? deliverables
        : String(deliverables)
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
      estimatedTimeline,
      totalFee: Number(totalFee),
      dpFee: Number(dpFee) || Number(totalFee),
      termsNote,
      status: 'sent',
    });

    booking.status = 'proposal_sent';
    booking.conflictCheckStatus = 'clear';
    await booking.save();

    await createNotification({
      userId: booking.customer,
      type: 'proposal_sent',
      title: 'Penawaran Jasa Hukum Diterima',
      message: `${booking.lawyer.fullName} mengirim penawaran untuk ${booking.bookingCode}.`,
      link: '/customer/bookings',
    });

    res.status(201).json({ proposal, booking });
  } catch (err) {
    next(err);
  }
});

// Customer: respond to proposal (accept / negotiate / reject)
router.patch(
  '/:id/proposals/:proposalId/respond',
  authenticate,
  authorize('customer'),
  async (req, res, next) => {
    try {
      const booking = await Booking.findById(req.params.id).populate('lawyer');
      if (!booking) return res.status(404).json({ message: 'Booking tidak ditemukan.' });
      if (booking.customer.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Akses ditolak.' });
      }

      const proposal = await Proposal.findOne({ _id: req.params.proposalId, booking: booking._id });
      if (!proposal) return res.status(404).json({ message: 'Penawaran tidak ditemukan.' });

      const { action, feedback = '' } = req.body; // 'accept' | 'negotiate' | 'reject'
      proposal.customerFeedback = feedback;

      let transaction = null;
      let invoice = null;

      if (action === 'accept') {
        proposal.status = 'accepted';
        booking.status = 'waiting_payment';
        booking.agreedAmount = proposal.totalFee;
        booking.dpAmount = proposal.dpFee || proposal.totalFee;
        booking.agreementAcceptedAt = new Date();

        const settings = await SiteSetting.findOne({ key: 'default' });
        const feePct = settings?.platformFeePercent ?? env.platformFeePercent;
        const payBase = booking.dpAmount;
        const platformFee = Math.round((payBase * feePct) / 100);
        const totalAmount = payBase + platformFee;

        transaction = await Transaction.create({
          transactionCode: genCode('TRX'),
          customer: req.user._id,
          lawyer: booking.lawyer._id,
          referenceType: 'booking',
          referenceId: booking._id,
          serviceName: `Jasa Hukum: ${booking.title}`,
          amount: payBase,
          platformFee,
          totalAmount,
          paymentMethod: 'bank_transfer',
          status: 'pending',
        });

        invoice = await Invoice.create({
          invoiceNumber: genCode('INV'),
          transaction: transaction._id,
          customer: req.user._id,
          lawyer: booking.lawyer._id,
          items: [{ description: `Pembayaran / DP Jasa Hukum: ${booking.title}`, amount: payBase }],
          subtotal: payBase,
          platformFee,
          total: totalAmount,
          status: 'unpaid',
        });

        await createNotification({
          userId: booking.lawyer.user,
          type: 'proposal_accepted',
          title: 'Penawaran Disetujui Klien',
          message: `${req.user.name} menyetujui penawaran untuk ${booking.bookingCode}. Menunggu pembayaran.`,
          link: '/lawyer/bookings',
        });
      } else if (action === 'negotiate') {
        proposal.status = 'negotiation';
        booking.status = 'negotiation';
        await createNotification({
          userId: booking.lawyer.user,
          type: 'proposal_negotiation',
          title: 'Permintaan Negosiasi Penawaran',
          message: `${req.user.name} mengajukan catatan negosiasi pada ${booking.bookingCode}.`,
          link: '/lawyer/bookings',
        });
      } else if (action === 'reject') {
        proposal.status = 'rejected';
        booking.status = 'cancelled';
        booking.cancellationReason = feedback || 'Penawaran ditolak klien.';
      } else {
        return res.status(400).json({ message: 'Aksi tidak valid.' });
      }

      await proposal.save();
      await booking.save();
      res.json({ proposal, booking, transaction, invoice });
    } catch (err) {
      next(err);
    }
  }
);

// Lawyer: add progress update
router.post('/:id/progress', authenticate, authorize('lawyer'), async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking tidak ditemukan.' });
    const allowed = await canAccessBooking(req.user, booking);
    if (!allowed) return res.status(403).json({ message: 'Akses ditolak.' });

    const { title, description = '', status = 'done' } = req.body;
    if (!title) return res.status(400).json({ message: 'Judul progres wajib diisi.' });

    booking.progressUpdates.push({
      title,
      description,
      status,
      updatedBy: req.user._id,
    });
    if (['agreement', 'waiting_payment'].includes(booking.status)) {
      booking.status = 'in_progress';
    }
    await booking.save();

    await createNotification({
      userId: booking.customer,
      type: 'booking_progress',
      title: `Pembaruan Progres (${booking.bookingCode})`,
      message: `${title}${description ? ` — ${description}` : ''}`,
      link: '/customer/bookings',
    });

    res.json({ booking });
  } catch (err) {
    next(err);
  }
});

// Update booking status (under_review, need_information, in_progress, completed, rejected, cancelled)
router.patch('/:id/status', authenticate, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('lawyer');
    if (!booking) return res.status(404).json({ message: 'Booking tidak ditemukan.' });
    const allowed = await canAccessBooking(req.user, booking);
    if (!allowed) return res.status(403).json({ message: 'Akses ditolak.' });

    const { status, conflictCheckStatus, reason, complaintNote } = req.body;
    if (conflictCheckStatus) booking.conflictCheckStatus = conflictCheckStatus;
    if (complaintNote !== undefined) booking.complaintNote = complaintNote;
    if (reason) booking.cancellationReason = reason;

    if (status) {
      if (req.user.role === 'customer' && status !== 'cancelled') {
        return res.status(403).json({ message: 'Customer hanya dapat membatalkan pesanan.' });
      }
      booking.status = status;
      if (status === 'completed') {
        booking.completedAt = new Date();
        await createNotification({
          userId: booking.customer,
          type: 'booking_completed',
          title: 'Layanan Hukum Selesai',
          message: `Pekerjaan untuk ${booking.bookingCode} telah selesai. Anda dapat memberikan ulasan.`,
          link: '/customer/bookings',
        });
        await createNotification({
          userId: booking.lawyer.user,
          type: 'booking_completed',
          title: 'Pesanan Diselesaikan',
          message: `Pesanan ${booking.bookingCode} telah ditandai selesai.`,
          link: '/lawyer/bookings',
        });
      }
    }

    await booking.save();
    res.json({ booking });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
