import { Review } from '../models/review.model.js';
import { Course } from '../models/course.model.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Add or update course review and rating
 * POST /api/v1/reviews/:courseId
 */
export const addOrUpdateReview = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const { rating, comment } = req.body;

  if (!rating || Number(rating) < 1 || Number(rating) > 5) {
    throw new ApiError(400, 'Rating must be an integer between 1 and 5');
  }

  if (!comment?.trim()) {
    throw new ApiError(400, 'Review comment is required');
  }

  // Verify student is enrolled
  const isEnrolled = req.user.enrolledCourses?.some(
    (cId) => cId.toString() === courseId.toString()
  );
  if (!isEnrolled) {
    throw new ApiError(403, 'You must be enrolled in this course to leave a review');
  }

  const course = await Course.findById(courseId);
  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  // Upsert review
  const review = await Review.findOneAndUpdate(
    { user: req.user._id, course: courseId },
    {
      $set: {
        rating: Number(rating),
        comment: comment.trim()
      }
    },
    { new: true, upsert: true, runValidators: true }
  );

  // Recalculate course ratings
  const allReviews = await Review.find({ course: courseId });
  const totalRatings = allReviews.length;
  const averageRating =
    totalRatings > 0
      ? allReviews.reduce((acc, item) => acc + item.rating, 0) / totalRatings
      : 0;

  course.averageRating = averageRating;
  course.totalRatings = totalRatings;
  await course.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        review,
        courseAverageRating: course.averageRating,
        courseTotalRatings: course.totalRatings
      },
      'Review submitted successfully'
    )
  );
});

/**
 * Get all reviews for a course
 * GET /api/v1/reviews/:courseId
 */
export const getCourseReviews = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const { page = 1, limit = 10 } = req.query;

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const totalReviews = await Review.countDocuments({ course: courseId });
  const reviews = await Review.find({ course: courseId })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        reviews,
        pagination: {
          totalReviews,
          totalPages: Math.ceil(totalReviews / limitNum),
          currentPage: pageNum,
          limit: limitNum
        }
      },
      'Course reviews fetched successfully'
    )
  );
});
