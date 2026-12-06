const express = require('express');
const Consultation = require('../models/Consultation');
const ConsultationMessage = require('../models/ConsultationMessage');
const Lawyer = require('../models/Lawyer');
const Transaction = require('../models/Transaction');
const Invoice = require('../models/Invoice');
const Document = require('../models/Document');
const SiteSetting = require('../models/SiteSetting');
const { authenticate, authorize } = require('../middleware/auth');
const { createNotification, notifyAdmins } = require('../utils/notify');
const { logAdminAction } = require('../utils/audit');
const env = require('../config/env');

const router = express.Router();

function genCode(prefix) {
  return `${prefix}-${Date.now().toString().slice(-6)}-${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;
}

async function canAccessConsultation(user, consultation) {
  if (user.role === 'admin') return true;
  if (consultation.customer._id
    ? consultation.customer._id.toString() === user._id.toString()
    : consultation.customer.toString() === user._id.toString()) {
    return true;
  }
  if (user.role === 'lawyer') {
    const lawyer = await Lawyer.findOne({ user: user._id });
    const lawyerId = consultation.lawyer._id
      ? consultation.lawyer._id.toString()
      : consultation.lawyer.toString();
    return lawyer && lawyer._id.toString() === lawyerId;
  }
  return false;
}

// Create consultation request (Customer)
router.post('/', authenticate, authorize('customer'), async (req, res, next) => {
  try {
    const {
      lawyerId,
      consultationType = 'chat',
      category,
      subject,
      chronology,
      scheduledDate,
      scheduledTime,
    } = req.body;

    if (!lawyerId || !category || !subject || !chronology || !scheduledDate || !scheduledTime) {
      return res.status(400).json({ message: 'Semua field wajib konsultasi harus diisi.' });
    }

    const lawyer = await Lawyer.findOne({
      _id: lawyerId,
      verificationStatus: 'approved',
      isPublished: true,
    });
    if (!lawyer) {
      return res.status(404).json({ message: 'Pengacara tidak ditemukan atau belum terverifikasi.' });
    }

    const settings = await SiteSetting.findOne({ key: 'default' });
    if (settings && settings.enabledConsultationTypes && !settings.enabledConsultationTypes[consultationType]) {
      return res.status(400).json({ message: 'Jenis konsultasi ini sedang tidak aktif.' });
    }

    // Prevent double booking! (AC-13)
    const conflict = await Consultation.findOne({
      lawyer: lawyer._id,
      scheduledDate,
      scheduledTime,
      status: { $nin: ['cancelled', 'rejected', 'refunded'] },
    });
    if (conflict) {
      return res
        .status(409)
        .json({ message: 'Jadwal yang dipilih sudah terisi. Silakan pilih waktu lain.' });
    }

    const fee = lawyer.consultationFee || 250000;
    const feePct = settings?.platformFeePercent ?? env.platformFeePercent;
    const platformFee = Math.round((fee * feePct) / 100);
    const totalAmount = fee + platformFee;

    const consultation = await Consultation.create({
      consultationCode: genCode('KSL'),
      customer: req.user._id,
      lawyer: lawyer._id,
      consultationType,
      category,
      subject: subject.trim(),
      chronology,
      scheduledDate,
      scheduledTime,
      fee,
      platformFee,
      totalAmount,
      status: 'pending_payment',
    });

    // Create pending transaction & invoice automatically
    const transaction = await Transaction.create({
      transactionCode: genCode('TRX'),
      customer: req.user._id,
      lawyer: lawyer._id,
      referenceType: 'consultation',
      referenceId: consultation._id,
      serviceName: `Konsultasi ${category} (${consultationType})`,
      amount: fee,
      platformFee,
      totalAmount,
      paymentMethod: 'bank_transfer',
      status: 'pending',
    });

    const invoice = await Invoice.create({
      invoiceNumber: genCode('INV'),
      transaction: transaction._id,
      customer: req.user._id,
      lawyer: lawyer._id,
      items: [{ description: `Konsultasi Hukum — ${lawyer.fullName} (${scheduledDate} ${scheduledTime})`, amount: fee }],
      subtotal: fee,
      platformFee,
      total: totalAmount,
      status: 'unpaid',
    });

    await createNotification({
      userId: req.user._id,
      type: 'consultation_request',
      title: 'Permintaan Konsultasi Dibuat',
      message: `Konsultasi ${consultation.consultationCode} dengan ${lawyer.fullName} menunggu konfirmasi pembayaran.`,
      link: `/customer/consultations`,
    });
    await createNotification({
      userId: lawyer.user,
      type: 'consultation_request',
      title: 'Permintaan Konsultasi Baru',
      message: `${req.user.name} menjadwalkan konsultasi pada ${scheduledDate} pukul ${scheduledTime}.`,
      link: `/lawyer/consultations`,
    });
    await notifyAdmins({
      type: 'consultation_request',
      title: 'Konsultasi Baru',
      message: `${consultation.consultationCode} dibuat oleh ${req.user.name}.`,
      link: `/admin/consultations`,
    });

    res.status(201).json({ consultation, transaction, invoice });
  } catch (err) {
    next(err);
  }
});

// List consultations (scoped by role)
router.get('/', authenticate, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    if (req.user.role === 'customer') {
      filter.customer = req.user._id;
    } else if (req.user.role === 'lawyer') {
      const lawyer = await Lawyer.findOne({ user: req.user._id });
      if (!lawyer) return res.json({ consultations: [] });
      filter.lawyer = lawyer._id;
    }

    const consultations = await Consultation.find(filter)
      .populate('customer', 'name email phone city')
      .populate('lawyer', 'fullName slug professionalTitle profilePhoto consultationFee practiceLocation')
      .sort({ createdAt: -1 });

    // Attach latest transaction id for convenience
    const ids = consultations.map((c) => c._id);
    const txs = await Transaction.find({ referenceType: 'consultation', referenceId: { $in: ids } });
    const txMap = new Map(txs.map((t) => [t.referenceId.toString(), t]));

    const enriched = consultations.map((c) => ({
      ...c.toObject(),
      transaction: txMap.get(c._id.toString()) || null,
    }));

    res.json({ consultations: enriched });
  } catch (err) {
    next(err);
  }
});

// Detail consultation
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const consultation = await Consultation.findById(req.params.id)
      .populate('customer', 'name email phone city')
      .populate('lawyer', 'fullName slug professionalTitle profilePhoto consultationFee practiceLocation user');

    if (!consultation) return res.status(404).json({ message: 'Konsultasi tidak ditemukan.' });
    const allowed = await canAccessConsultation(req.user, consultation);
    if (!allowed) return res.status(403).json({ message: 'Akses ditolak.' });

    if (req.user.role === 'admin') {
      await logAdminAction(req, 'view_consultation_detail', 'Consultation', consultation._id, {
        code: consultation.consultationCode,
      });
    }

    const [messages, documents, transaction] = await Promise.all([
      ConsultationMessage.find({ consultation: consultation._id })
        .populate('sender', 'name role')
        .sort({ createdAt: 1 }),
      Document.find({ contextType: 'consultation', contextId: consultation._id }).sort({ createdAt: -1 }),
      Transaction.findOne({ referenceType: 'consultation', referenceId: consultation._id }),
    ]);

    res.json({ consultation, messages, documents, transaction });
  } catch (err) {
    next(err);
  }
});

// Update consultation status (accept, reject, reschedule, start, complete, cancel, complaint)
router.patch('/:id/status', authenticate, async (req, res, next) => {
  try {
    const consultation = await Consultation.findById(req.params.id).populate('lawyer');
    if (!consultation) return res.status(404).json({ message: 'Konsultasi tidak ditemukan.' });

    const allowed = await canAccessConsultation(req.user, consultation);
    if (!allowed) return res.status(403).json({ message: 'Akses ditolak.' });

    const { status, reason, rescheduleDate, rescheduleTime, meetingLink, conflictCheckConfirmed, complaintNote } =
      req.body;

    if (complaintNote !== undefined) {
      consultation.complaintNote = complaintNote;
    }

    if (status) {
      if (req.user.role === 'customer' && !['cancelled', 'confirmed'].includes(status)) {
        return res.status(403).json({ message: 'Tindakan status tidak diizinkan untuk customer.' });
      }
      if (status === 'rescheduling' && rescheduleDate && rescheduleTime) {
        const conflict = await Consultation.findOne({
          _id: { $ne: consultation._id },
          lawyer: consultation.lawyer._id,
          scheduledDate: rescheduleDate,
          scheduledTime: rescheduleTime,
          status: { $nin: ['cancelled', 'rejected', 'refunded'] },
        });
        if (conflict) {
          return res.status(409).json({ message: 'Jadwal baru bertabrakan dengan konsultasi lain.' });
        }
        consultation.rescheduleProposal = {
          date: rescheduleDate,
          time: rescheduleTime,
          reason: reason || '',
        };
      }
      if (status === 'confirmed' && consultation.status === 'rescheduling' && consultation.rescheduleProposal?.date) {
        consultation.scheduledDate = consultation.rescheduleProposal.date;
        consultation.scheduledTime = consultation.rescheduleProposal.time;
      }
      if (conflictCheckConfirmed !== undefined) {
        consultation.conflictCheckConfirmed = Boolean(conflictCheckConfirmed);
      }
      if (meetingLink !== undefined) {
        consultation.meetingLink = meetingLink;
      }
      if (reason && ['cancelled', 'rejected'].includes(status)) {
        consultation.cancellationReason = reason;
      }
      if (status === 'completed') {
        consultation.completedAt = new Date();
      }
      consultation.status = status;
    }

    await consultation.save();

    // Send notifications
    if (status === 'confirmed') {
      await createNotification({
        userId: consultation.customer,
        type: 'consultation_accepted',
        title: 'Konsultasi Dikonfirmasi',
        message: `${consultation.lawyer.fullName} menyetujui jadwal konsultasi ${consultation.consultationCode}.`,
        link: '/customer/consultations',
      });
    } else if (status === 'rejected') {
      await createNotification({
        userId: consultation.customer,
        type: 'consultation_rejected',
        title: 'Konsultasi Ditolak',
        message: `Konsultasi ${consultation.consultationCode} ditolak oleh pengacara. ${reason || ''}`,
        link: '/customer/consultations',
      });
    } else if (status === 'completed') {
      await createNotification({
        userId: consultation.customer,
        type: 'consultation_completed',
        title: 'Konsultasi Selesai',
        message: `Konsultasi ${consultation.consultationCode} telah selesai. Anda kini dapat memberikan ulasan.`,
        link: '/customer/consultations',
      });
    }

    res.json({ consultation });
  } catch (err) {
    next(err);
  }
});

// Consultation Chat Messages
router.get('/:id/messages', authenticate, async (req, res, next) => {
  try {
    const consultation = await Consultation.findById(req.params.id);
    if (!consultation) return res.status(404).json({ message: 'Konsultasi tidak ditemukan.' });
    const allowed = await canAccessConsultation(req.user, consultation);
    if (!allowed) return res.status(403).json({ message: 'Akses ditolak.' });

    const messages = await ConsultationMessage.find({ consultation: consultation._id })
      .populate('sender', 'name role')
      .sort({ createdAt: 1 });
    res.json({ messages });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/messages', authenticate, async (req, res, next) => {
  try {
    const consultation = await Consultation.findById(req.params.id).populate('lawyer');
    if (!consultation) return res.status(404).json({ message: 'Konsultasi tidak ditemukan.' });
    const allowed = await canAccessConsultation(req.user, consultation);
    if (!allowed) return res.status(403).json({ message: 'Akses ditolak.' });

    const { content, attachmentDocId } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Isi pesan tidak boleh kosong.' });
    }

    const msg = await ConsultationMessage.create({
      consultation: consultation._id,
      sender: req.user._id,
      senderRole: req.user.role,
      content: content.trim(),
      attachmentDocId: attachmentDocId || null,
    });
    await msg.populate('sender', 'name role');

    const targetUser =
      req.user.role === 'customer' ? consultation.lawyer.user : consultation.customer;
    await createNotification({
      userId: targetUser,
      type: 'consultation_message',
      title: `Pesan Baru (${consultation.consultationCode})`,
      message: `${req.user.name}: ${content.trim().slice(0, 80)}`,
      link: req.user.role === 'customer' ? '/lawyer/consultations' : '/customer/consultations',
    });

    res.status(201).json({ message: msg });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
