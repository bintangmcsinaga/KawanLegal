const express = require('express');
const fs = require('fs');
const path = require('path');
const Document = require('../models/Document');
const Consultation = require('../models/Consultation');
const Booking = require('../models/Booking');
const Lawyer = require('../models/Lawyer');
const { authenticate } = require('../middleware/auth');
const { uploadPrivate, PRIVATE_DIR } = require('../middleware/upload');
const { signFileDownloadToken, verifyFileDownloadToken } = require('../utils/tokens');
const { logAdminAction } = require('../utils/audit');

const router = express.Router();

// Upload private document
router.post('/upload', authenticate, uploadPrivate.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'File wajib diunggah.' });

    const { contextType = 'general', contextId = null, categoryLabel = 'Dokumen Pendukung' } =
      req.body;
    const authorizedUsers = [req.user._id];

    if (contextType === 'consultation' && contextId) {
      const c = await Consultation.findById(contextId).populate('lawyer');
      if (c) {
        authorizedUsers.push(c.customer);
        if (c.lawyer?.user) authorizedUsers.push(c.lawyer.user);
      }
    } else if (contextType === 'booking' && contextId) {
      const b = await Booking.findById(contextId).populate('lawyer');
      if (b) {
        authorizedUsers.push(b.customer);
        if (b.lawyer?.user) authorizedUsers.push(b.lawyer.user);
      }
    }

    const doc = await Document.create({
      owner: req.user._id,
      uploadedBy: req.user._id,
      contextType,
      contextId: contextId || null,
      authorizedUsers: [...new Set(authorizedUsers.map((u) => u.toString()))],
      originalName: req.file.originalname,
      storedFilename: req.file.filename,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      categoryLabel,
      isPrivate: true,
    });

    res.status(201).json({ document: doc });
  } catch (err) {
    next(err);
  }
});

// List documents accessible to the authenticated user
router.get('/', authenticate, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.contextType) filter.contextType = req.query.contextType;
    if (req.query.contextId) filter.contextId = req.query.contextId;

    if (req.user.role !== 'admin') {
      filter.$or = [{ owner: req.user._id }, { authorizedUsers: req.user._id }];
    }

    const documents = await Document.find(filter)
      .populate('uploadedBy', 'name role')
      .sort({ createdAt: -1 });
    res.json({ documents });
  } catch (err) {
    next(err);
  }
});

// Generate short-lived signed download URL (Security req #6)
router.get('/:id/signed-url', authenticate, async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Dokumen tidak ditemukan.' });

    const uid = req.user._id.toString();
    const isAuthorized =
      req.user.role === 'admin' ||
      doc.owner.toString() === uid ||
      doc.authorizedUsers.some((u) => u.toString() === uid);

    if (!isAuthorized) {
      return res.status(403).json({ message: 'Anda tidak berwenang mengakses dokumen ini.' });
    }

    if (req.user.role === 'admin') {
      await logAdminAction(req, 'access_private_document', 'Document', doc._id, {
        originalName: doc.originalName,
      });
    }

    const { exp, sig } = signFileDownloadToken(doc._id.toString(), uid, 300);
    const url = `/api/documents/${doc._id}/download?uid=${uid}&exp=${exp}&sig=${sig}`;
    res.json({ url, expiresInSeconds: 300 });
  } catch (err) {
    next(err);
  }
});

// Download via signed URL
router.get('/:id/download', async (req, res, next) => {
  try {
    const { uid, exp, sig } = req.query;
    if (!verifyFileDownloadToken(req.params.id, uid, exp, sig)) {
      return res.status(403).json({ message: 'Tautan unduhan tidak valid atau sudah kedaluwarsa.' });
    }
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Dokumen tidak ditemukan.' });

    const filePath = path.join(PRIVATE_DIR, doc.storedFilename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Berkas fisik tidak ditemukan di penyimpanan.' });
    }

    res.setHeader('Content-Type', doc.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(doc.originalName)}"`);
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    next(err);
  }
});

// Delete own document
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Dokumen tidak ditemukan.' });
    if (doc.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Akses ditolak.' });
    }
    const filePath = path.join(PRIVATE_DIR, doc.storedFilename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await doc.deleteOne();
    res.json({ message: 'Dokumen berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
