const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');

const PUBLIC_DIR = path.join(__dirname, '../../uploads/public');
const PRIVATE_DIR = path.join(__dirname, '../../uploads/private');

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.mkdirSync(PRIVATE_DIR, { recursive: true });

const ALLOWED_PUBLIC_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
];

const ALLOWED_PRIVATE_MIMES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

function createStorage(targetDir) {
  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, targetDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${Date.now()}-${uuidv4()}${ext}`);
    },
  });
}

const uploadPublic = multer({
  storage: createStorage(PUBLIC_DIR),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_PUBLIC_MIMES.includes(file.mimetype)) {
      const err = new Error('Tipe file publik hanya mendukung JPG, PNG, WebP, atau SVG.');
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  },
});

const uploadPrivate = multer({
  storage: createStorage(PRIVATE_DIR),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_PRIVATE_MIMES.includes(file.mimetype)) {
      const err = new Error('Tipe dokumen hanya mendukung PDF, DOC, DOCX, JPG, PNG, atau WebP.');
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  },
});

module.exports = {
  PUBLIC_DIR,
  PRIVATE_DIR,
  uploadPublic,
  uploadPrivate,
};
