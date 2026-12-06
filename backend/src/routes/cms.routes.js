const express = require('express');
const fs = require('fs');
const path = require('path');
const Article = require('../models/Article');
const Category = require('../models/Category');
const Page = require('../models/Page');
const Faq = require('../models/Faq');
const Testimonial = require('../models/Testimonial');
const Media = require('../models/Media');
const SiteSetting = require('../models/SiteSetting');
const Lawyer = require('../models/Lawyer');
const Service = require('../models/Service');
const ContactMessage = require('../models/ContactMessage');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadPublic, PUBLIC_DIR } = require('../middleware/upload');
const { logAdminAction } = require('../utils/audit');

const router = express.Router();

// Public: Homepage bundled data (CMS-driven)
router.get('/homepage', async (req, res, next) => {
  try {
    const [homepagePage, settings, services, featuredLawyers, articles, testimonials, faqs] =
      await Promise.all([
        Page.findOne({ slug: 'homepage' }),
        SiteSetting.findOne({ key: 'default' }),
        Service.find({ isActive: true }).sort({ sortOrder: 1 }).limit(8),
        Lawyer.find({ verificationStatus: 'approved', isPublished: true, isFeatured: true })
          .populate('specializations')
          .sort({ ratingAvg: -1 })
          .limit(6),
        Article.find({ status: 'published' })
          .populate('category', 'name slug')
          .sort({ isFeatured: -1, publishedAt: -1 })
          .limit(4),
        Testimonial.find({ isVerified: true, isFeatured: true }).sort({ sortOrder: 1 }).limit(6),
        Faq.find({ isPublished: true }).sort({ sortOrder: 1 }).limit(6),
      ]);

    res.json({
      homepage: homepagePage,
      settings,
      services,
      featuredLawyers,
      articles,
      testimonials,
      faqs,
    });
  } catch (err) {
    next(err);
  }
});

// Public: Site settings
router.get('/settings', async (req, res, next) => {
  try {
    let settings = await SiteSetting.findOne({ key: 'default' });
    if (!settings) settings = await SiteSetting.create({ key: 'default' });
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

// Admin: Update site settings
router.put('/settings', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const settings = await SiteSetting.findOneAndUpdate(
      { key: 'default' },
      req.body,
      { new: true, upsert: true }
    );
    await logAdminAction(req, 'update_site_settings', 'SiteSetting', settings._id);
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

// Pages (including Homepage predefined blocks)
router.get('/pages', async (req, res, next) => {
  try {
    const pages = await Page.find().sort({ title: 1 });
    res.json({ pages });
  } catch (err) {
    next(err);
  }
});

router.get('/pages/:slug', async (req, res, next) => {
  try {
    const page = await Page.findOne({ slug: req.params.slug });
    if (!page) return res.status(404).json({ message: 'Halaman tidak ditemukan.' });
    res.json({ page });
  } catch (err) {
    next(err);
  }
});

router.post('/pages', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const page = await Page.create(req.body);
    await logAdminAction(req, 'create_page', 'Page', page._id, { slug: page.slug });
    res.status(201).json({ page });
  } catch (err) {
    next(err);
  }
});

router.put('/pages/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const page = await Page.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!page) return res.status(404).json({ message: 'Halaman tidak ditemukan.' });
    await logAdminAction(req, 'update_page', 'Page', page._id, { slug: page.slug });
    res.json({ page });
  } catch (err) {
    next(err);
  }
});

router.delete('/pages/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const page = await Page.findByIdAndDelete(req.params.id);
    if (!page) return res.status(404).json({ message: 'Halaman tidak ditemukan.' });
    await logAdminAction(req, 'delete_page', 'Page', page._id, { slug: page.slug });
    res.json({ message: 'Halaman dihapus.' });
  } catch (err) {
    next(err);
  }
});

// Article Categories
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.post('/categories', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const { name, description = '' } = req.body;
    const slug =
      req.body.slug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const category = await Category.create({ name, slug, description });
    await logAdminAction(req, 'create_category', 'Category', category._id, { name });
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
});

router.delete('/categories/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Kategori dihapus.' });
  } catch (err) {
    next(err);
  }
});

// Articles
router.get('/articles', async (req, res, next) => {
  try {
    const { search = '', category = '', status = 'published', sort = 'latest', limit = 20 } =
      req.query;
    const filter = {};
    if (status !== 'all') filter.status = status;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { excerpt: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }
    if (category) {
      const cat = await Category.findOne({
        $or: [
          { slug: category },
          ...(category.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: category }] : []),
        ],
      });
      if (cat) filter.category = cat._id;
    }

    const sortObj = sort === 'popular' ? { viewsCount: -1 } : { publishedAt: -1, createdAt: -1 };
    const articles = await Article.find(filter)
      .populate('category', 'name slug')
      .sort(sortObj)
      .limit(Number(limit) || 20);
    res.json({ articles });
  } catch (err) {
    next(err);
  }
});

router.get('/articles/:slugOrId', async (req, res, next) => {
  try {
    const query = req.params.slugOrId.match(/^[0-9a-fA-F]{24}$/)
      ? { _id: req.params.slugOrId }
      : { slug: req.params.slugOrId };
    const article = await Article.findOneAndUpdate(
      query,
      { $inc: { viewsCount: 1 } },
      { new: true }
    ).populate('category', 'name slug');
    if (!article) return res.status(404).json({ message: 'Artikel tidak ditemukan.' });

    const related = await Article.find({
      _id: { $ne: article._id },
      category: article.category?._id,
      status: 'published',
    })
      .populate('category', 'name slug')
      .limit(3);

    res.json({ article, related });
  } catch (err) {
    next(err);
  }
});

router.post('/articles', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const { title, content, category } = req.body;
    if (!title || !content || !category) {
      return res.status(400).json({ message: 'Judul, kategori, dan isi artikel wajib diisi.' });
    }
    const slug =
      req.body.slug ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
        '-' +
        Date.now().toString().slice(-4);
    const article = await Article.create({
      ...req.body,
      slug,
      author: req.user._id,
      authorName: req.body.authorName || req.user.name,
      publishedAt: req.body.status === 'published' ? new Date() : null,
    });
    await logAdminAction(req, 'create_article', 'Article', article._id, { title });
    res.status(201).json({ article });
  } catch (err) {
    next(err);
  }
});

router.put('/articles/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const update = { ...req.body };
    if (update.status === 'published' && !update.publishedAt) {
      update.publishedAt = new Date();
    }
    const article = await Article.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!article) return res.status(404).json({ message: 'Artikel tidak ditemukan.' });
    await logAdminAction(req, 'update_article', 'Article', article._id, { title: article.title });
    res.json({ article });
  } catch (err) {
    next(err);
  }
});

router.delete('/articles/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const article = await Article.findByIdAndDelete(req.params.id);
    if (!article) return res.status(404).json({ message: 'Artikel tidak ditemukan.' });
    await logAdminAction(req, 'delete_article', 'Article', article._id, { title: article.title });
    res.json({ message: 'Artikel dihapus.' });
  } catch (err) {
    next(err);
  }
});

// FAQs
router.get('/faqs', async (req, res, next) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isPublished: true };
    const faqs = await Faq.find(filter).sort({ sortOrder: 1, createdAt: 1 });
    res.json({ faqs });
  } catch (err) {
    next(err);
  }
});

router.post('/faqs', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const faq = await Faq.create(req.body);
    await logAdminAction(req, 'create_faq', 'Faq', faq._id);
    res.status(201).json({ faq });
  } catch (err) {
    next(err);
  }
});

router.put('/faqs/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const faq = await Faq.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ faq });
  } catch (err) {
    next(err);
  }
});

router.delete('/faqs/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    await Faq.findByIdAndDelete(req.params.id);
    res.json({ message: 'FAQ dihapus.' });
  } catch (err) {
    next(err);
  }
});

// Testimonials
router.get('/testimonials', async (req, res, next) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isVerified: true, isFeatured: true };
    const testimonials = await Testimonial.find(filter).sort({ sortOrder: 1, createdAt: -1 });
    res.json({ testimonials });
  } catch (err) {
    next(err);
  }
});

router.post('/testimonials', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const testimonial = await Testimonial.create(req.body);
    await logAdminAction(req, 'create_testimonial', 'Testimonial', testimonial._id);
    res.status(201).json({ testimonial });
  } catch (err) {
    next(err);
  }
});

router.put('/testimonials/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ testimonial });
  } catch (err) {
    next(err);
  }
});

router.delete('/testimonials/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    await Testimonial.findByIdAndDelete(req.params.id);
    res.json({ message: 'Testimoni dihapus.' });
  } catch (err) {
    next(err);
  }
});

// Media Library (Public assets only!)
router.get('/media', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.search) {
      filter.filename = { $regex: req.query.search, $options: 'i' };
    }
    const media = await Media.find(filter).sort({ createdAt: -1 });
    res.json({ media });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/media',
  authenticate,
  authorize('admin'),
  uploadPublic.single('file'),
  async (req, res, next) => {
    try {
      if (!req.file) return res.status(400).json({ message: 'File media wajib diunggah.' });
      const item = await Media.create({
        filename: req.body.filename || req.file.originalname,
        storedFilename: req.file.filename,
        url: `/uploads/public/${req.file.filename}`,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        altText: req.body.altText || '',
        uploadedBy: req.user._id,
      });
      await logAdminAction(req, 'upload_media', 'Media', item._id, { filename: item.filename });
      res.status(201).json({ media: item });
    } catch (err) {
      next(err);
    }
  }
);

router.put('/media/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const item = await Media.findByIdAndUpdate(
      req.params.id,
      { filename: req.body.filename, altText: req.body.altText },
      { new: true }
    );
    res.json({ media: item });
  } catch (err) {
    next(err);
  }
});

router.delete('/media/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const item = await Media.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Media tidak ditemukan.' });
    const filePath = path.join(PUBLIC_DIR, item.storedFilename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await item.deleteOne();
    await logAdminAction(req, 'delete_media', 'Media', item._id, { filename: item.filename });
    res.json({ message: 'Media dihapus.' });
  } catch (err) {
    next(err);
  }
});

// Public Contact Form
router.post('/contact', async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'Nama, email, subjek, dan pesan wajib diisi.' });
    }
    const msg = await ContactMessage.create({ name, email, phone, subject, message });
    res.status(201).json({ message: 'Pesan Anda telah diterima. Tim kami akan segera menghubungi Anda.', contact: msg });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
