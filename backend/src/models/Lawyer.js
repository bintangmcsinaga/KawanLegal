const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, required: true },
    degree: { type: String, required: true },
    year: { type: String, default: '' },
  },
  { _id: false }
);

const lawyerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    slug: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    professionalTitle: { type: String, default: 'S.H., Advokat' },
    profilePhoto: { type: String, default: '' },
    biography: { type: String, default: '' },
    specializations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LawyerSpecialization' }],
    specializationNames: [{ type: String }],
    experienceYears: { type: Number, default: 1, min: 0 },
    education: [educationSchema],
    organization: { type: String, default: 'PERADI' },
    licenseNumber: { type: String, default: '' },
    licenseVerified: { type: Boolean, default: false },
    practiceLocation: { type: String, default: 'Jakarta' },
    consultationFee: { type: Number, default: 250000, min: 0 },
    consultationTypes: {
      type: [String],
      enum: ['chat', 'video', 'phone', 'in_person'],
      default: ['chat', 'video', 'phone'],
    },
    isAvailable: { type: Boolean, default: true },
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    isPublished: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    ratingAvg: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    pendingProfileChanges: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lawyer', lawyerSchema);
