import mongoose from 'mongoose';

const WorshipScheduleSchema = new mongoose.Schema(
  {
    serviceName: { type: String, required: true, trim: true },
    day: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    venue: { type: String, default: '', trim: true },
    location: { type: String, default: 'Main Sanctuary', trim: true },
    description: { type: String, default: '' },
    category: { type: String, default: 'Holy Communion', trim: true },
    showOnHomepage: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'worshipSchedules' }
);

WorshipScheduleSchema.index({ order: 1, isPublished: 1 });
WorshipScheduleSchema.index({ showOnHomepage: 1, isPublished: 1, order: 1 });

export default mongoose.models.WorshipSchedule ||
  mongoose.model('WorshipSchedule', WorshipScheduleSchema);
