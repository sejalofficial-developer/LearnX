import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
      maxLength: [120, 'Title cannot exceed 120 characters'],
      index: true
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      index: true
    },
    subtitle: {
      type: String,
      trim: true,
      maxLength: [200, 'Subtitle cannot exceed 200 characters']
    },
    description: {
      type: String,
      required: [true, 'Course description is required']
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    category: {
      type: String,
      required: [true, 'Course category is required'],
      index: true
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'All Levels'],
      default: 'Beginner'
    },
    language: {
      type: String,
      default: 'English'
    },
    price: {
      type: Number,
      required: [true, 'Course price is required'],
      min: [0, 'Price must be non-negative']
    },
    discountedPrice: {
      type: Number,
      validate: {
        validator: function (val) {
          if (val === undefined || val === null) return true;
          return val <= this.price;
        },
        message: 'Discounted price ({VALUE}) must be less than or equal to regular price'
      }
    },
    thumbnail: {
      url: { type: String, required: true },
      publicId: { type: String, required: true }
    },
    sections: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Section'
      }
    ],
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft'
    },
    isApproved: {
      type: Boolean,
      default: false
    },
    enrolledStudentsCount: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be less than 0'],
      max: [5, 'Rating cannot exceed 5'],
      set: (val) => Math.round(val * 10) / 10
    },
    totalRatings: {
      type: Number,
      default: 0
    },
    totalDuration: {
      type: Number, // Duration in seconds
      default: 0
    }
  },
  { timestamps: true }
);

courseSchema.index({ title: 'text', description: 'text', category: 'text' });

export const Course = mongoose.model('Course', courseSchema);
