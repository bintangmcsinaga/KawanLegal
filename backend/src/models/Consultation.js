const mongoose = require('mongoose');

const consultationSchema = new mongoose.Schema(
  {
    consultationCode: { type: String, required: true, unique: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    lawyer: { type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer', required: true, index: true },
    consultationType: {
      type: String,
      enum: ['chat', 'video', 'phone', 'in_person'],
      default: 'chat',
    },
    category: { type: String, required: true },
    subject: { type: String, required: true, trim: true },
    chronology: { type: String, required: true },
    scheduledDate: { type: String, required: true, index: true }, // YYYY-MM-DD
    scheduledTime: { type: String, required: true }, // HH:mm
    durationMinutes: { type: Number, default: 60 },
    fee: { type: Number, required: true, min: 0 },
    platformFee: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: [
        'pending_payment',
        'waiting_confirmation',
        'confirmed',
        'rescheduling',
        'in_progress',
        'completed',
        'rejected',
        'cancelled',
        'refunded',
      ],
      default: 'pending_payment',
      index: true,
    },
    rescheduleProposal: {
      date: { type: String, default: '' },
      time: { type: String, default: '' },
      reason: { type: String, default: '' },
    },
    conflictCheckConfirmed: { type: Boolean, default: false },
    cancellationReason: { type: String, default: '' },
    complaintNote: { type: String, default: '' },
    meetingLink: { type: String, default: '' },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Consultation', consultationSchema);
