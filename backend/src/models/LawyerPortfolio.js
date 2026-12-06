const mongoose = require('mongoose');

const lawyerPortfolioSchema = new mongoose.Schema(
  {
    lawyer: { type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer', required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Pengalaman Perkara',
        'Pendampingan Perusahaan',
        'Litigasi',
        'Non-Litigasi',
        'Seminar & Kegiatan',
        'Publikasi & Artikel',
        'Sertifikasi & Pelatihan',
      ],
      default: 'Pengalaman Perkara',
    },
    description: { type: String, required: true },
    year: { type: Number, required: true },
    supportingDocUrl: { type: String, default: '' },
    sortOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
    isVerifiedByAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LawyerPortfolio', lawyerPortfolioSchema);
