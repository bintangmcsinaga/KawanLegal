const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    lawyer: { type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer', required: true, index: true },
    referenceType: { type: String, enum: ['consultation', 'booking'], required: true },
    referenceId: { type: mongoose.Schema.Types.ObjectId, required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, required: true, trim: true },
    isVisible: { type: Boolean, default: true },
    isReported: { type: Boolean, default: false },
    reportReason: { type: String, default: '' },
    moderationNote: { type: String, default: '' },
  },
  { timestamps: true }
);

reviewSchema.index({ customer: 1, referenceType: 1, referenceId: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
