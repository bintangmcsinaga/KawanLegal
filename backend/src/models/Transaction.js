const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    transactionCode: { type: String, required: true, unique: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    lawyer: { type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer', required: true, index: true },
    referenceType: { type: String, enum: ['consultation', 'booking'], required: true },
    referenceId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    serviceName: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    platformFee: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ['bank_transfer', 'virtual_account', 'qris', 'ewallet', 'manual_confirmation'],
      default: 'bank_transfer',
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded', 'cancelled'],
      default: 'pending',
      index: true,
    },
    idempotencyKey: { type: String, unique: true, sparse: true },
    paidAt: { type: Date, default: null },
    refundedAt: { type: Date, default: null },
    refundReason: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
