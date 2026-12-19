import mongoose from 'mongoose';

const sectionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Section title is required'],
      trim: true
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true
    },
    order: {
      type: Number,
      required: true,
      default: 1
    },
    lectures: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lecture'
      }
    ]
  },
  { timestamps: true }
);

sectionSchema.index({ courseId: 1, order: 1 });

export const Section = mongoose.model('Section', sectionSchema);
