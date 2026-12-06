const mongoose = require('mongoose');

const consultationMessageSchema = new mongoose.Schema(
  {
    consultation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Consultation',
      required: true,
      index: true,
    },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    senderRole: { type: String, enum: ['customer', 'lawyer', 'admin'], required: true },
    content: { type: String, required: true, trim: true },
    attachmentDocId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', default: null },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ConsultationMessage', consultationMessageSchema);
