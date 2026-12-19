import mongoose from 'mongoose';

const CalendarEventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    startTime: { type: String, default: '', trim: true },
    endTime: { type: String, default: '', trim: true },
    description: { type: String, default: '' },
    category: {
      type: String,
      enum: ['worship', 'fellowship', 'ministry', 'feast', 'meeting', 'general'],
      default: 'general',
    },
    location: { type: String, default: '', trim: true },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'calendarEvents' }
);

CalendarEventSchema.index({ date: 1, isPublished: 1 });

export default mongoose.models.CalendarEvent ||
  mongoose.model('CalendarEvent', CalendarEventSchema);
