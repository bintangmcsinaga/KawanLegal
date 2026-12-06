const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true, index: true },
    shortDescription: { type: String, default: '' },
    description: { type: String, required: true },
    scope: [{ type: String }],
    requiredDocuments: [{ type: String }],
    estimatedProcess: { type: String, default: 'Menyesuaikan kompleksitas perkara' },
    pricingType: { type: String, enum: ['fixed', 'range', 'proposal'], default: 'proposal' },
    priceMin: { type: Number, default: 0 },
    priceMax: { type: Number, default: 0 },
    lawyers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer' }],
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);
