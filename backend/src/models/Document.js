const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    contextType: {
      type: String,
      enum: ['consultation', 'booking', 'verification', 'general'],
      default: 'general',
      index: true,
    },
    contextId: { type: mongoose.Schema.Types.ObjectId, default: null, index: true },
    authorizedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    originalName: { type: String, required: true },
    storedFilename: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    categoryLabel: { type: String, default: 'Dokumen Pendukung' },
    isPrivate: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Document', documentSchema);
