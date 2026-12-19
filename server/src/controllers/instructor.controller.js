import { Course } from '../models/course.model.js';
import { Order } from '../models/order.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Get Instructor Analytics & Earnings Breakdown
 * GET /api/v1/instructor/analytics
 */
export const getInstructorAnalytics = asyncHandler(async (req, res) => {
  const instructorId = req.user._id;

  // Find all courses authored by this instructor
  const courses = await Course.find({ instructor: instructorId })
    .select('title slug thumbnail price discountedPrice enrolledStudentsCount averageRating totalRatings status createdAt')
    .sort({ createdAt: -1 });

  const courseIds = courses.map((c) => c._id);

  // Aggregate total earnings across instructor's courses
  const earningsAggregation = await Order.aggregate([
    {
      $match: {
        course: { $in: courseIds },
        status: 'paid'
      }
    },
    {
      $group: {
        _id: null,
        totalEarnings: { $sum: '$amount' },
        totalSales: { $sum: 1 }
      }
    }
  ]);

  const totalEarnings = earningsAggregation[0]?.totalEarnings || 0;
  const totalSales = earningsAggregation[0]?.totalSales || 0;

  // Total enrolled students count
  const totalEnrolledStudents = courses.reduce(
    (acc, c) => acc + (c.enrolledStudentsCount || 0),
    0
  );

  // Course-wise Revenue Breakdown
  const courseRevenueAggregation = await Order.aggregate([
    {
      $match: {
        course: { $in: courseIds },
        status: 'paid'
      }
    },
    {
      $group: {
        _id: '$course',
        revenue: { $sum: '$amount' },
        salesCount: { $sum: 1 }
      }
    }
  ]);

  const courseRevenueMap = {};
  courseRevenueAggregation.forEach((item) => {
    courseRevenueMap[item._id.toString()] = {
      revenue: item.revenue,
      salesCount: item.salesCount
    };
  });

  const coursePerformance = courses.map((course) => {
    const stats = courseRevenueMap[course._id.toString()] || { revenue: 0, salesCount: 0 };
    return {
      _id: course._id,
      title: course.title,
      slug: course.slug,
      thumbnail: course.thumbnail?.url,
      price: course.price,
      discountedPrice: course.discountedPrice,
      status: course.status,
      enrolledStudentsCount: course.enrolledStudentsCount,
      averageRating: course.averageRating,
      totalRatings: course.totalRatings,
      revenue: stats.revenue,
      salesCount: stats.salesCount
    };
  });

  // Recent 10 Enrollments
  const recentEnrollments = await Order.find({
    course: { $in: courseIds },
    status: 'paid'
  })
    .populate('user', 'name email avatar')
    .populate('course', 'title price')
    .sort({ createdAt: -1 })
    .limit(10);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        metrics: {
          totalEarnings,
          totalSales,
          totalCourses: courses.length,
          totalEnrolledStudents
        },
        coursePerformance,
        recentEnrollments
      },
      'Instructor analytics retrieved successfully'
    )
  );
});
