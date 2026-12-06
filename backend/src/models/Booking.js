const mongoose = require('mongoose');

const progressItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    status: { type: String, enum: ['in_progress', 'done'], default: 'done' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, required: true, unique: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    lawyer: { type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer', required: true, index: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', default: null },
    serviceCategory: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    caseDescription: { type: String, required: true },
    urgency: { type: String, enum: ['normal', 'segera', 'mendesak'], default: 'normal' },
    opposingParty: { type: String, default: '' }, // Untuk pemeriksaan konflik kepentingan
    conflictCheckStatus: {
      type: String,
      enum: ['pending', 'clear', 'conflict'],
      default: 'pending',
    },
    status: {
      type: String,
      enum: [
        'submitted',
        'under_review',
        'need_information',
        'proposal_sent',
        'negotiation',
        'waiting_payment',
        'agreement',
        'in_progress',
        'completed',
        'rejected',
        'cancelled',
      ],
      default: 'submitted',
      index: true,
    },
    agreedAmount: { type: Number, default: 0 },
    dpAmount: { type: Number, default: 0 },
    agreementAcceptedAt: { type: Date, default: null },
    progressUpdates: [progressItemSchema],
    cancellationReason: { type: String, default: '' },
    complaintNote: { type: String, default: '' },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
