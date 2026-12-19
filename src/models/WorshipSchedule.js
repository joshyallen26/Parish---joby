import mongoose from 'mongoose';

const WorshipScheduleSchema = new mongoose.Schema(
  {
    serviceName: { type: String, required: true, trim: true },
    day: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    location: { type: String, default: 'Main Sanctuary', trim: true },
    description: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'worshipSchedules' }
);

WorshipScheduleSchema.index({ order: 1, isPublished: 1 });

export default mongoose.models.WorshipSchedule ||
  mongoose.model('WorshipSchedule', WorshipScheduleSchema);
