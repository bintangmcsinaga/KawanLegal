const mongoose = require('mongoose');

const pageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    subtitle: { type: String, default: '' },
    content: { type: String, default: '' },
    blocks: [
      {
        type: { type: String, required: true },
        title: { type: String, default: '' },
        subtitle: { type: String, default: '' },
        body: { type: String, default: '' },
        imageUrl: { type: String, default: '' },
        ctaLabel: { type: String, default: '' },
        ctaHref: { type: String, default: '' },
        secondaryCtaLabel: { type: String, default: '' },
        secondaryCtaHref: { type: String, default: '' },
        visible: { type: Boolean, default: true },
        order: { type: Number, default: 0 },
        items: { type: mongoose.Schema.Types.Mixed, default: [] },
      },
    ],
    metaTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Page', pageSchema);
