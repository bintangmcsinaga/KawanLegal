const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true, trim: true },
    clientRole: { type: String, default: 'Klien Kawan Legal' },
    serviceUsed: { type: String, default: 'Konsultasi Hukum' },
    content: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    sourceReview: { type: mongoose.Schema.Types.ObjectId, ref: 'Review', default: null },
    isVerified: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Testimonial', testimonialSchema);
