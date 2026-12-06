const express = require('express');
const Lawyer = require('../models/Lawyer');
const LawyerPortfolio = require('../models/LawyerPortfolio');
const LawyerSchedule = require('../models/LawyerSchedule');
const LawyerSpecialization = require('../models/LawyerSpecialization');
const LawyerVerification = require('../models/LawyerVerification');
const Consultation = require('../models/Consultation');
const Review = require('../models/Review');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadPrivate, uploadPublic } = require('../middleware/upload');
const { notifyAdmins } = require('../utils/notify');

const router = express.Router();

function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(mins) {
  const h = String(Math.floor(mins / 60)).padStart(2, '0');
  const m = String(mins % 60).padStart(2, '0');
  return `${h}:${m}`;
}

// Public: list specializations
router.get('/specializations', async (req, res, next) => {
  try {
    const items = await LawyerSpecialization.find({ isActive: true }).sort({ name: 1 });
    res.json({ specializations: items });
  } catch (err) {
    next(err);
  }
});

// Public: directory of verified & published lawyers
router.get('/', async (req, res, next) => {
  try {
    const {
      search = '',
      specialization = '',
      location = '',
      minFee,
      maxFee,
      available,
      featured,
      sort = 'relevance',
      page = 1,
      limit = 9,
    } = req.query;

    const filter = { verificationStatus: 'approved', isPublished: true };

    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { specializationNames: { $regex: search, $options: 'i' } },
        { biography: { $regex: search, $options: 'i' } },
      ];
    }
    if (specialization) {
      filter.specializationNames = { $regex: specialization, $options: 'i' };
    }
    if (location) {
      filter.practiceLocation = { $regex: location, $options: 'i' };
    }
    if (minFee || maxFee) {
      filter.consultationFee = {};
      if (minFee) filter.consultationFee.$gte = Number(minFee);
      if (maxFee) filter.consultationFee.$lte = Number(maxFee);
    }
    if (available === 'true') {
      filter.isAvailable = true;
    }
    if (featured === 'true') {
      filter.isFeatured = true;
    }

    let sortObj = { isFeatured: -1, ratingAvg: -1, experienceYears: -1 };
    if (sort === 'fee_asc') sortObj = { consultationFee: 1 };
    if (sort === 'fee_desc') sortObj = { consultationFee: -1 };
    if (sort === 'experience') sortObj = { experienceYears: -1 };
    if (sort === 'rating') sortObj = { ratingAvg: -1, reviewCount: -1 };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 9));
    const [lawyers, total] = await Promise.all([
      Lawyer.find(filter)
        .populate('specializations')
        .sort(sortObj)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Lawyer.countDocuments(filter),
    ]);

    res.json({
      lawyers,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
});

// Lawyer self: get my lawyer dashboard profile, portfolios, schedule, verifications
router.get('/me/profile', authenticate, authorize('lawyer'), async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findOne({ user: req.user._id }).populate('specializations');
    if (!lawyer) {
      return res.status(404).json({ message: 'Profil pengacara tidak ditemukan.' });
    }
    const [portfolios, schedule, verifications] = await Promise.all([
      LawyerPortfolio.find({ lawyer: lawyer._id }).sort({ sortOrder: 1, year: -1 }),
      LawyerSchedule.findOne({ lawyer: lawyer._id }),
      LawyerVerification.find({ lawyer: lawyer._id }).sort({ createdAt: -1 }),
    ]);
    res.json({ lawyer, portfolios, schedule, verifications });
  } catch (err) {
    next(err);
  }
});

// Lawyer self: update profile
router.put('/me/profile', authenticate, authorize('lawyer'), async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findOne({ user: req.user._id });
    if (!lawyer) return res.status(404).json({ message: 'Profil pengacara tidak ditemukan.' });

    const {
      fullName,
      professionalTitle,
      biography,
      specializations,
      experienceYears,
      education,
      organization,
      licenseNumber,
      practiceLocation,
      consultationFee,
      consultationTypes,
      isAvailable,
      profilePhoto,
    } = req.body;

    if (fullName) lawyer.fullName = fullName.trim();
    if (professionalTitle !== undefined) lawyer.professionalTitle = professionalTitle;
    if (biography !== undefined) lawyer.biography = biography;
    if (experienceYears !== undefined) lawyer.experienceYears = Number(experienceYears);
    if (education !== undefined) lawyer.education = education;
    if (organization !== undefined) lawyer.organization = organization;
    if (licenseNumber !== undefined) lawyer.licenseNumber = licenseNumber;
    if (practiceLocation !== undefined) lawyer.practiceLocation = practiceLocation;
    if (consultationFee !== undefined) lawyer.consultationFee = Number(consultationFee);
    if (consultationTypes !== undefined) lawyer.consultationTypes = consultationTypes;
    if (isAvailable !== undefined) lawyer.isAvailable = Boolean(isAvailable);
    if (profilePhoto !== undefined) lawyer.profilePhoto = profilePhoto;

    if (Array.isArray(specializations)) {
      const specs = await LawyerSpecialization.find({ _id: { $in: specializations } });
      lawyer.specializations = specs.map((s) => s._id);
      lawyer.specializationNames = specs.map((s) => s.name);
    }

    await lawyer.save();
    await lawyer.populate('specializations');
    res.json({ lawyer });
  } catch (err) {
    next(err);
  }
});

// Lawyer self: upload profile photo (public)
router.post(
  '/me/photo',
  authenticate,
  authorize('lawyer'),
  uploadPublic.single('photo'),
  async (req, res, next) => {
    try {
      if (!req.file) return res.status(400).json({ message: 'File foto diperlukan.' });
      const url = `/uploads/public/${req.file.filename}`;
      const lawyer = await Lawyer.findOneAndUpdate(
        { user: req.user._id },
        { profilePhoto: url },
        { new: true }
      );
      res.json({ profilePhoto: url, lawyer });
    } catch (err) {
      next(err);
    }
  }
);

// Lawyer self: upload verification document (private storage!)
router.post(
  '/me/verifications',
  authenticate,
  authorize('lawyer'),
  uploadPrivate.single('document'),
  async (req, res, next) => {
    try {
      if (!req.file) return res.status(400).json({ message: 'Dokumen verifikasi diperlukan.' });
      const lawyer = await Lawyer.findOne({ user: req.user._id });
      if (!lawyer) return res.status(404).json({ message: 'Profil pengacara tidak ditemukan.' });

      const doc = await LawyerVerification.create({
        lawyer: lawyer._id,
        documentType: req.body.documentType || 'ktpa',
        documentName: req.body.documentName || req.file.originalname,
        storedFilename: req.file.filename,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        status: 'pending',
      });

      await notifyAdmins({
        type: 'lawyer_verification_doc',
        title: 'Dokumen Verifikasi Pengacara',
        message: `${lawyer.fullName} mengunggah dokumen verifikasi (${doc.documentType}).`,
        link: '/admin/lawyers',
      });

      res.status(201).json({ verification: doc });
    } catch (err) {
      next(err);
    }
  }
);

// Lawyer self: Portfolio CRUD
router.post('/me/portfolios', authenticate, authorize('lawyer'), async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findOne({ user: req.user._id });
    if (!lawyer) return res.status(404).json({ message: 'Profil pengacara tidak ditemukan.' });
    const { title, category, description, year, supportingDocUrl, sortOrder, isPublished } =
      req.body;
    if (!title || !description || !year) {
      return res.status(400).json({ message: 'Judul, deskripsi, dan tahun wajib diisi.' });
    }
    const item = await LawyerPortfolio.create({
      lawyer: lawyer._id,
      title,
      category: category || 'Pengalaman Perkara',
      description,
      year: Number(year),
      supportingDocUrl: supportingDocUrl || '',
      sortOrder: Number(sortOrder) || 0,
      isPublished: isPublished !== false,
    });
    res.status(201).json({ portfolio: item });
  } catch (err) {
    next(err);
  }
});

router.put('/me/portfolios/:id', authenticate, authorize('lawyer'), async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findOne({ user: req.user._id });
    const item = await LawyerPortfolio.findOneAndUpdate(
      { _id: req.params.id, lawyer: lawyer._id },
      req.body,
      { new: true }
    );
    if (!item) return res.status(404).json({ message: 'Item portofolio tidak ditemukan.' });
    res.json({ portfolio: item });
  } catch (err) {
    next(err);
  }
});

router.delete('/me/portfolios/:id', authenticate, authorize('lawyer'), async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findOne({ user: req.user._id });
    const deleted = await LawyerPortfolio.findOneAndDelete({
      _id: req.params.id,
      lawyer: lawyer._id,
    });
    if (!deleted) return res.status(404).json({ message: 'Item portofolio tidak ditemukan.' });
    res.json({ message: 'Portofolio dihapus.' });
  } catch (err) {
    next(err);
  }
});

// Lawyer self: Schedule update
router.put('/me/schedule', authenticate, authorize('lawyer'), async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findOne({ user: req.user._id });
    if (!lawyer) return res.status(404).json({ message: 'Profil pengacara tidak ditemukan.' });
    const { slotDurationMinutes, workingDays, unavailableDates } = req.body;
    const schedule = await LawyerSchedule.findOneAndUpdate(
      { lawyer: lawyer._id },
      {
        ...(slotDurationMinutes && { slotDurationMinutes: Number(slotDurationMinutes) }),
        ...(workingDays && { workingDays }),
        ...(unavailableDates && { unavailableDates }),
      },
      { new: true, upsert: true }
    );
    res.json({ schedule });
  } catch (err) {
    next(err);
  }
});

// Public: available consultation slots for a specific date (prevents double booking!)
router.get('/:idOrSlug/slots', async (req, res, next) => {
  try {
    const { date } = req.query; // YYYY-MM-DD
    if (!date) return res.status(400).json({ message: 'Parameter date (YYYY-MM-DD) diperlukan.' });

    const query = req.params.idOrSlug.match(/^[0-9a-fA-F]{24}$/)
      ? { _id: req.params.idOrSlug }
      : { slug: req.params.idOrSlug };
    const lawyer = await Lawyer.findOne(query);
    if (!lawyer) return res.status(404).json({ message: 'Pengacara tidak ditemukan.' });

    const schedule = await LawyerSchedule.findOne({ lawyer: lawyer._id });
    if (!schedule || schedule.unavailableDates.includes(date)) {
      return res.json({ date, slots: [], unavailable: true });
    }

    const dayOfWeek = new Date(`${date}T00:00:00`).getDay();
    const dayCfg = schedule.workingDays.find((d) => d.dayOfWeek === dayOfWeek && d.isActive);
    if (!dayCfg) {
      return res.json({ date, slots: [], unavailable: true });
    }

    const existing = await Consultation.find({
      lawyer: lawyer._id,
      scheduledDate: date,
      status: { $nin: ['cancelled', 'rejected', 'refunded'] },
    }).select('scheduledTime');
    const bookedTimes = new Set(existing.map((c) => c.scheduledTime));

    const start = timeToMinutes(dayCfg.startTime);
    const end = timeToMinutes(dayCfg.endTime);
    const breakStart = dayCfg.breakStart ? timeToMinutes(dayCfg.breakStart) : -1;
    const breakEnd = dayCfg.breakEnd ? timeToMinutes(dayCfg.breakEnd) : -1;
    const step = schedule.slotDurationMinutes || 60;

    const slots = [];
    for (let t = start; t + step <= end; t += step) {
      const overlapsBreak = breakStart >= 0 && t < breakEnd && t + step > breakStart;
      if (overlapsBreak) continue;
      const timeStr = minutesToTime(t);
      slots.push({
        time: timeStr,
        available: !bookedTimes.has(timeStr),
      });
    }

    res.json({ date, slotDurationMinutes: step, slots });
  } catch (err) {
    next(err);
  }
});

// Public: lawyer detail profile (by slug or id)
router.get('/:idOrSlug', async (req, res, next) => {
  try {
    const query = req.params.idOrSlug.match(/^[0-9a-fA-F]{24}$/)
      ? { _id: req.params.idOrSlug }
      : { slug: req.params.idOrSlug };

    const lawyer = await Lawyer.findOne({
      ...query,
      verificationStatus: 'approved',
      isPublished: true,
    }).populate('specializations');

    if (!lawyer) {
      return res.status(404).json({ message: 'Profil pengacara tidak ditemukan.' });
    }

    const [portfolios, schedule, reviews] = await Promise.all([
      LawyerPortfolio.find({ lawyer: lawyer._id, isPublished: true }).sort({
        sortOrder: 1,
        year: -1,
      }),
      LawyerSchedule.findOne({ lawyer: lawyer._id }),
      Review.find({ lawyer: lawyer._id, isVisible: true })
        .populate('customer', 'name city')
        .sort({ createdAt: -1 })
        .limit(20),
    ]);

    res.json({ lawyer, portfolios, schedule, reviews });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
