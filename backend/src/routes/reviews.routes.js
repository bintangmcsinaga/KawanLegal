const express = require('express');
const Review = require('../models/Review');
const Consultation = require('../models/Consultation');
const Booking = require('../models/Booking');
const Lawyer = require('../models/Lawyer');
const Testimonial = require('../models/Testimonial');
const { authenticate, authorize } = require('../middleware/auth');
const { createNotification } = require('../utils/notify');
const { logAdminAction } = require('../utils/audit');

const router = express.Router();

async function recalcLawyerRating(lawyerId) {
  const stats = await Review.aggregate([
    { $match: { lawyer: lawyerId, isVisible: true } },
    { $group: { _id: '$lawyer', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const avg = stats[0] ? Math.round(stats[0].avg * 10) / 10 : 0;
  const count = stats[0] ? stats[0].count : 0;
  await Lawyer.findByIdAndUpdate(lawyerId, { ratingAvg: avg, reviewCount: count });
}

// Create review (AC-14: ONLY customers who completed the consultation or booking)
router.post('/', authenticate, authorize('customer'), async (req, res, next) => {
  try {
    const { referenceType, referenceId, rating, comment } = req.body;
    if (!referenceType || !referenceId || !rating || !comment) {
      return res.status(400).json({ message: 'Rating dan ulasan wajib diisi.' });
    }

    let lawyerId;
    if (referenceType === 'consultation') {
      const c = await Consultation.findOne({
        _id: referenceId,
        customer: req.user._id,
        status: 'completed',
      }).populate('lawyer');
      if (!c) {
        return res
          .status(400)
          .json({ message: 'Ulasan hanya dapat diberikan untuk konsultasi yang telah selesai.' });
      }
      lawyerId = c.lawyer._id;
    } else if (referenceType === 'booking') {
      const b = await Booking.findOne({
        _id: referenceId,
        customer: req.user._id,
        status: 'completed',
      }).populate('lawyer');
      if (!b) {
        return res
          .status(400)
          .json({ message: 'Ulasan hanya dapat diberikan untuk layanan booking yang telah selesai.' });
      }
      lawyerId = b.lawyer._id;
    } else {
      return res.status(400).json({ message: 'Tipe referensi tidak valid.' });
    }

    const review = await Review.create({
      customer: req.user._id,
      lawyer: lawyerId,
      referenceType,
      referenceId,
      rating: Number(rating),
      comment: comment.trim(),
    });

    await recalcLawyerRating(lawyerId);

    const lawyer = await Lawyer.findById(lawyerId);
    if (lawyer) {
      await createNotification({
        userId: lawyer.user,
        type: 'new_review',
        title: 'Ulasan Baru dari Klien',
        message: `${req.user.name} memberikan rating ${rating}/5 untuk layanan Anda.`,
        link: '/lawyer/overview',
      });
    }

    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

// Admin: list all reviews
router.get('/', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate('customer', 'name email')
      .populate('lawyer', 'fullName slug')
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

// Admin: moderate review (hide/show)
router.patch('/:id/moderate', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const { isVisible, moderationNote = '' } = req.body;
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { isVisible: Boolean(isVisible), moderationNote },
      { new: true }
    );
    if (!review) return res.status(404).json({ message: 'Ulasan tidak ditemukan.' });
    await recalcLawyerRating(review.lawyer);
    await logAdminAction(req, 'moderate_review', 'Review', review._id, { isVisible });
    res.json({ review });
  } catch (err) {
    next(err);
  }
});

// Admin: promote verified review to homepage testimonial
router.post('/:id/promote-testimonial', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id).populate('customer', 'name city');
    if (!review) return res.status(404).json({ message: 'Ulasan tidak ditemukan.' });

    const testimonial = await Testimonial.create({
      clientName: review.customer.name,
      clientRole: review.customer.city ? `Klien — ${review.customer.city}` : 'Klien Terverifikasi',
      serviceUsed: review.referenceType === 'consultation' ? 'Konsultasi Hukum' : 'Pendampingan Hukum',
      content: review.comment,
      rating: review.rating,
      sourceReview: review._id,
      isVerified: true,
      isFeatured: true,
    });

    await logAdminAction(req, 'promote_review_to_testimonial', 'Testimonial', testimonial._id);
    res.status(201).json({ testimonial });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
