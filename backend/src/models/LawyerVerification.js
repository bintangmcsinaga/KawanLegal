const mongoose = require('mongoose');

const lawyerVerificationSchema = new mongoose.Schema(
  {
    lawyer: { type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer', required: true, index: true },
    documentType: {
      type: String,
      enum: ['ktpa', 'berita_acara_sumpah', 'ijazah_sh', 'ktp', 'lainnya'],
      required: true,
    },
    documentName: { type: String, required: true },
    storedFilename: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    adminNotes: { type: String, default: '' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LawyerVerification', lawyerVerificationSchema);
