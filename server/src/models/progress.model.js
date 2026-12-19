import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true
    },
    completedLectures: [
      {
        lectureId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Lecture',
          required: true
        },
        completedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    progressPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    isCompleted: {
      type: Boolean,
      default: false
    },
    certificateUrl: {
      type: String,
      default: null
    },
    certificateIssuedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

progressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export const Progress = mongoose.model('Progress', progressSchema);
