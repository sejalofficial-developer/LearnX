import { User } from '../models/user.model.js';
import { Course } from '../models/course.model.js';
import { Order } from '../models/order.model.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Get Platform-Wide Analytics Dashboard
 * GET /api/v1/admin/analytics
 */
export const getPlatformAnalytics = asyncHandler(async (req, res) => {
  // Aggregate Platform Gross Revenue
  const revenueAggregation = await Order.aggregate([
    { $match: { status: 'paid' } },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$amount' },
        totalOrders: { $sum: 1 }
      }
    }
  ]);

  const totalRevenue = revenueAggregation[0]?.totalRevenue || 0;
  const totalPaidOrders = revenueAggregation[0]?.totalOrders || 0;

  // Counts
  const totalStudents = await User.countDocuments({ role: 'student' });
  const totalInstructors = await User.countDocuments({ role: 'instructor' });
  const pendingInstructors = await User.countDocuments({
    role: 'instructor',
    status: 'pending'
  });
  const totalCourses = await Course.countDocuments();
  const publishedCourses = await Course.countDocuments({ status: 'published' });

  // Monthly Revenue Trend (Last 6 Months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyRevenue = await Order.aggregate([
    {
      $match: {
        status: 'paid',
        createdAt: { $gte: sixMonthsAgo }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        revenue: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  // Recent 10 Transactions
  const recentOrders = await Order.find({ status: 'paid' })
    .populate('user', 'name email avatar')
    .populate('course', 'title price thumbnail')
    .sort({ createdAt: -1 })
    .limit(10);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        metrics: {
          totalRevenue,
          totalPaidOrders,
          totalStudents,
          totalInstructors,
          pendingInstructors,
          totalCourses,
          publishedCourses
        },
        monthlyRevenue,
        recentOrders
      },
      'Platform analytics retrieved successfully'
    )
  );
});

/**
 * Get Paginated & Filterable User Directory
 * GET /api/v1/admin/users
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  const { role, status, search, page = 1, limit = 15 } = req.query;

  const query = {};

  if (role && role !== 'all') {
    query.role = role;
  }

  if (status && status !== 'all') {
    query.status = status;
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const totalUsers = await User.countDocuments(query);
  const users = await User.find(query)
    .select('-refreshToken')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        users,
        pagination: {
          totalUsers,
          totalPages: Math.ceil(totalUsers / limitNum),
          currentPage: pageNum,
          limit: limitNum
        }
      },
      'User directory retrieved successfully'
    )
  );
});

/**
 * Approve Instructor Application or Block/Unblock User
 * PATCH /api/v1/admin/users/:id/status
 */
export const updateUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const allowedStatuses = ['active', 'blocked', 'pending'];
  if (!status || !allowedStatuses.includes(status)) {
    throw new ApiError(400, `Status must be one of: ${allowedStatuses.join(', ')}`);
  }

  // Prevent admin from blocking their own account
  if (req.user._id.toString() === id.toString() && status === 'blocked') {
    throw new ApiError(400, 'Administrators cannot suspend their own account');
  }

  const user = await User.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true, runValidators: true }
  ).select('-refreshToken');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      user,
      `User status updated to ${status} successfully`
    )
  );
});

/**
 * Moderate Course (Approve/Reject or change publication status)
 * PATCH /api/v1/admin/courses/:id/moderate
 */
export const moderateCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isApproved, status } = req.body;

  const updateFields = {};

  if (isApproved !== undefined) {
    updateFields.isApproved = Boolean(isApproved);
  }

  if (status) {
    const validStatuses = ['draft', 'published', 'archived'];
    if (!validStatuses.includes(status)) {
      throw new ApiError(400, `Course status must be one of: ${validStatuses.join(', ')}`);
    }
    updateFields.status = status;
  }

  const course = await Course.findByIdAndUpdate(
    id,
    { $set: updateFields },
    { new: true }
  ).populate('instructor', 'name email');

  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  return res.status(200).json(
    new ApiResponse(200, course, 'Course moderation settings updated successfully')
  );
});
