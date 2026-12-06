const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Lawyer = require('../models/Lawyer');
const LawyerVerification = require('../models/LawyerVerification');
const Consultation = require('../models/Consultation');
const Booking = require('../models/Booking');
const Transaction = require('../models/Transaction');
const AdminLog = require('../models/AdminLog');
const ContactMessage = require('../models/ContactMessage');
const { authenticate, authorize } = require('../middleware/auth');
const { PRIVATE_DIR } = require('../middleware/upload');
const { logAdminAction } = require('../utils/audit');
const { createNotification } = require('../utils/notify');

const router = express.Router();

router.use(authenticate, authorize('admin'));

// Admin Dashboard KPIs
router.get('/dashboard', async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalLawyers,
      pendingVerifications,
      totalConsultations,
      activeConsultations,
      totalBookings,
      revenueAgg,
      recentTransactions,
      recentActivities,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Lawyer.countDocuments(),
      Lawyer.countDocuments({ verificationStatus: 'pending' }),
      Consultation.countDocuments(),
      Consultation.countDocuments({ status: { $in: ['confirmed', 'in_progress', 'waiting_confirmation'] } }),
      Booking.countDocuments(),
      Transaction.aggregate([
        { $match: { status: 'paid' } },
        {
          $group: {
            _id: null,
            totalGross: { $sum: '$totalAmount' },
            totalPlatformFee: { $sum: '$platformFee' },
            count: { $sum: 1 },
          },
        },
      ]),
      Transaction.find()
        .populate('customer', 'name email')
        .populate('lawyer', 'fullName')
        .sort({ createdAt: -1 })
        .limit(8),
      AdminLog.find().populate('admin', 'name email').sort({ createdAt: -1 }).limit(12),
    ]);

    res.json({
      stats: {
        totalUsers,
        totalLawyers,
        pendingVerifications,
        totalConsultations,
        activeConsultations,
        totalBookings,
        revenueTotal: revenueAgg[0]?.totalGross || 0,
        platformFeeTotal: revenueAgg[0]?.totalPlatformFee || 0,
        paidTransactionCount: revenueAgg[0]?.count || 0,
      },
      recentTransactions,
      recentActivities,
    });
  } catch (err) {
    next(err);
  }
});

// User Management
router.get('/users', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
      ];
    }
    const users = await User.find(filter)
      .select('-passwordHash -refreshTokenHash')
      .sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id/status', async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: Boolean(req.body.isActive) },
      { new: true }
    ).select('-passwordHash -refreshTokenHash');
    if (!user) return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
    await logAdminAction(req, 'toggle_user_status', 'User', user._id, { isActive: user.isActive });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// Admin Management: create additional admin account
router.post('/admins', async (req, res, next) => {
  try {
    const { name, email, password, phone = '' } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ message: 'Nama, email, dan kata sandi (min 6 karakter) wajib diisi.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const admin = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: 'admin',
      phone,
    });
    await logAdminAction(req, 'create_admin', 'User', admin._id, { email: admin.email });
    res.status(201).json({
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (err) {
    next(err);
  }
});

// Lawyer Management & Verification
router.get('/lawyers', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.verificationStatus) filter.verificationStatus = req.query.verificationStatus;
    const lawyers = await Lawyer.find(filter)
      .populate('user', 'email phone isActive')
      .populate('specializations')
      .sort({ createdAt: -1 });

    const lawyerIds = lawyers.map((l) => l._id);
    const verifs = await LawyerVerification.find({ lawyer: { $in: lawyerIds } }).sort({
      createdAt: -1,
    });
    const verifMap = new Map();
    for (const v of verifs) {
      const k = v.lawyer.toString();
      if (!verifMap.has(k)) verifMap.set(k, []);
      verifMap.get(k).push(v);
    }

    const enriched = lawyers.map((l) => ({
      ...l.toObject(),
      verifications: verifMap.get(l._id.toString()) || [],
    }));
    res.json({ lawyers: enriched });
  } catch (err) {
    next(err);
  }
});

// Admin: approve/reject lawyer verification (AC-03: profile not published before verified)
router.patch('/lawyers/:id/verify', async (req, res, next) => {
  try {
    const { verificationStatus, adminNotes = '', publish = true } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(verificationStatus)) {
      return res.status(400).json({ message: 'Status verifikasi tidak valid.' });
    }
    const lawyer = await Lawyer.findById(req.params.id);
    if (!lawyer) return res.status(404).json({ message: 'Pengacara tidak ditemukan.' });

    lawyer.verificationStatus = verificationStatus;
    lawyer.licenseVerified = verificationStatus === 'approved';
    lawyer.isPublished = verificationStatus === 'approved' ? Boolean(publish) : false;
    await lawyer.save();

    await LawyerVerification.updateMany(
      { lawyer: lawyer._id, status: 'pending' },
      {
        status: verificationStatus,
        adminNotes,
        reviewedBy: req.user._id,
        reviewedAt: new Date(),
      }
    );

    await logAdminAction(req, 'verify_lawyer', 'Lawyer', lawyer._id, {
      verificationStatus,
      adminNotes,
    });

    await createNotification({
      userId: lawyer.user,
      type: 'lawyer_verification',
      title:
        verificationStatus === 'approved'
          ? 'Verifikasi Pengacara Disetujui'
          : 'Verifikasi Pengacara Memerlukan Perbaikan',
      message:
        verificationStatus === 'approved'
          ? 'Selamat, profil profesional Anda telah diverifikasi dan dipublikasikan di Kawan Legal.'
          : `Pendaftaran Anda ditolak. Catatan admin: ${adminNotes || 'Silakan lengkapi dokumen.'}`,
      link: '/lawyer/profile',
    });

    res.json({ lawyer });
  } catch (err) {
    next(err);
  }
});

// Admin: toggle featured or published
router.patch('/lawyers/:id', async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findById(req.params.id);
    if (!lawyer) return res.status(404).json({ message: 'Pengacara tidak ditemukan.' });

    if (req.body.isPublished && lawyer.verificationStatus !== 'approved') {
      return res
        .status(400)
        .json({ message: 'Profil pengacara tidak dapat dipublikasikan sebelum diverifikasi.' });
    }

    if (req.body.isPublished !== undefined) lawyer.isPublished = Boolean(req.body.isPublished);
    if (req.body.isFeatured !== undefined) lawyer.isFeatured = Boolean(req.body.isFeatured);
    if (req.body.isAvailable !== undefined) lawyer.isAvailable = Boolean(req.body.isAvailable);
    await lawyer.save();

    await logAdminAction(req, 'update_lawyer_flags', 'Lawyer', lawyer._id, req.body);
    res.json({ lawyer });
  } catch (err) {
    next(err);
  }
});

// Admin: view private lawyer verification document (audited)
router.get('/verifications/:docId/file', async (req, res, next) => {
  try {
    const doc = await LawyerVerification.findById(req.params.docId);
    if (!doc) return res.status(404).json({ message: 'Dokumen verifikasi tidak ditemukan.' });
    const filePath = path.join(PRIVATE_DIR, doc.storedFilename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Berkas tidak ditemukan.' });
    }
    await logAdminAction(req, 'view_verification_doc', 'LawyerVerification', doc._id, {
      documentType: doc.documentType,
    });
    res.setHeader('Content-Type', doc.mimeType);
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    next(err);
  }
});

// Reports & Audit Logs & Contact Messages
router.get('/reports', async (req, res, next) => {
  try {
    const [consultationsByStatus, bookingsByStatus, revenueByType, topLawyers] = await Promise.all([
      Consultation.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Transaction.aggregate([
        { $match: { status: 'paid' } },
        {
          $group: {
            _id: '$referenceType',
            totalAmount: { $sum: '$totalAmount' },
            platformFee: { $sum: '$platformFee' },
            count: { $sum: 1 },
          },
        },
      ]),
      Lawyer.find({ verificationStatus: 'approved' })
        .select('fullName practiceLocation ratingAvg reviewCount consultationFee')
        .sort({ ratingAvg: -1, reviewCount: -1 })
        .limit(5),
    ]);

    res.json({ consultationsByStatus, bookingsByStatus, revenueByType, topLawyers });
  } catch (err) {
    next(err);
  }
});

router.get('/logs', async (req, res, next) => {
  try {
    const logs = await AdminLog.find()
      .populate('admin', 'name email')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});

router.get('/contacts', async (req, res, next) => {
  try {
    const contacts = await ContactMessage.find().sort({ createdAt: -1 }).limit(100);
    res.json({ contacts });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
