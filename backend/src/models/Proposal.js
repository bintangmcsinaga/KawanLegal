const mongoose = require('mongoose');

const proposalSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    lawyer: { type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer', required: true },
    scopeOfWork: { type: String, required: true },
    deliverables: [{ type: String }],
    estimatedTimeline: { type: String, required: true },
    totalFee: { type: Number, required: true, min: 0 },
    dpFee: { type: Number, default: 0, min: 0 },
    termsNote: { type: String, default: '' },
    status: {
      type: String,
      enum: ['sent', 'negotiation', 'accepted', 'rejected'],
      default: 'sent',
    },
    customerFeedback: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Proposal', proposalSchema);
