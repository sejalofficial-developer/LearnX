import mongoose from 'mongoose';

const lectureSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Lecture title is required'],
      trim: true
    },
    sectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Section',
      required: true,
      index: true
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true
    },
    videoUrl: {
      type: String,
      required: [true, 'Lecture video URL is required']
    },
    videoPublicId: {
      type: String,
      required: true
    },
    audioUrl: {
      type: String,
      default: ''
    },
    duration: {
      type: Number, // Duration in seconds
      required: true,
      default: 0
    },
    isPreviewFree: {
      type: Boolean,
      default: false
    },
    order: {
      type: Number,
      required: true,
      default: 1
    },
    resources: [
      {
        title: { type: String, required: true },
        fileUrl: { type: String, required: true },
        publicId: { type: String, required: true },
        fileType: {
          type: String,
          enum: ['pdf', 'doc', 'zip', 'other'],
          default: 'pdf'
        }
      }
    ]
  },
  { timestamps: true }
);

lectureSchema.index({ sectionId: 1, order: 1 });

export const Lecture = mongoose.model('Lecture', lectureSchema);
