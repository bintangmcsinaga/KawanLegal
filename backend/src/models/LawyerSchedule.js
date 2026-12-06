const mongoose = require('mongoose');

const workingDaySchema = new mongoose.Schema(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true }, // 0=Sun..6=Sat
    isActive: { type: Boolean, default: true },
    startTime: { type: String, default: '09:00' }, // HH:mm
    endTime: { type: String, default: '17:00' },
    breakStart: { type: String, default: '12:00' },
    breakEnd: { type: String, default: '13:00' },
  },
  { _id: false }
);

const lawyerScheduleSchema = new mongoose.Schema(
  {
    lawyer: { type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer', required: true, unique: true },
    slotDurationMinutes: { type: Number, default: 60, min: 15, max: 180 },
    workingDays: {
      type: [workingDaySchema],
      default: [
        { dayOfWeek: 1, isActive: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
        { dayOfWeek: 2, isActive: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
        { dayOfWeek: 3, isActive: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
        { dayOfWeek: 4, isActive: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
        { dayOfWeek: 5, isActive: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
      ],
    },
    unavailableDates: [{ type: String }], // YYYY-MM-DD
  },
  { timestamps: true }
);

module.exports = mongoose.model('LawyerSchedule', lawyerScheduleSchema);
