const express = require('express');
const Service = require('../models/Service');
const { authenticate, authorize } = require('../middleware/auth');
const { logAdminAction } = require('../utils/audit');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { category, includeInactive } = req.query;
    const filter = {};
    if (!includeInactive) filter.isActive = true;
    if (category) filter.category = category;

    const services = await Service.find(filter)
      .populate({
        path: 'lawyers',
        match: { verificationStatus: 'approved', isPublished: true },
        select: 'fullName slug professionalTitle profilePhoto practiceLocation consultationFee ratingAvg specializationNames',
      })
      .sort({ sortOrder: 1, name: 1 });
    res.json({ services });
  } catch (err) {
    next(err);
  }
});

router.get('/:slugOrId', async (req, res, next) => {
  try {
    const query = req.params.slugOrId.match(/^[0-9a-fA-F]{24}$/)
      ? { _id: req.params.slugOrId }
      : { slug: req.params.slugOrId };
    const service = await Service.findOne(query).populate({
      path: 'lawyers',
      match: { verificationStatus: 'approved', isPublished: true },
      select: 'fullName slug professionalTitle profilePhoto practiceLocation consultationFee ratingAvg experienceYears specializationNames',
    });
    if (!service) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
    res.json({ service });
  } catch (err) {
    next(err);
  }
});

router.post('/', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const { name, category, description } = req.body;
    if (!name || !category || !description) {
      return res.status(400).json({ message: 'Nama, kategori, dan deskripsi layanan wajib diisi.' });
    }
    const slug =
      req.body.slug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const service = await Service.create({ ...req.body, slug });
    await logAdminAction(req, 'create_service', 'Service', service._id, { name });
    res.status(201).json({ service });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!service) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
    await logAdminAction(req, 'update_service', 'Service', service._id, { name: service.name });
    res.json({ service });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!service) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
    await logAdminAction(req, 'archive_service', 'Service', service._id, { name: service.name });
    res.json({ message: 'Layanan diarsipkan.', service });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
