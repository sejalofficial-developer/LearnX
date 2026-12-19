import { User } from '../models/user.model.js';
import { Course } from '../models/course.model.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../services/cloudinary.service.js';

/**
 * Update basic user details (name, bio)
 * PUT /api/v1/users/profile
 */
export const updateUserProfile = asyncHandler(async (req, res) => {
  const { name, bio } = req.body;

  if (!name?.trim()) {
    throw new ApiError(400, 'Name is required');
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        name: name.trim(),
        bio: bio !== undefined ? bio.trim() : req.user.bio
      }
    },
    { new: true, runValidators: true }
  ).select('-refreshToken');

  return res
    .status(200)
    .json(new ApiResponse(200, updatedUser, 'Profile updated successfully'));
});

/**
 * Upload and update user profile avatar via Cloudinary
 * PUT /api/v1/users/avatar
 */
export const updateUserAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload an image file for the avatar');
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  // Upload new image buffer to Cloudinary
  const uploadResult = await uploadToCloudinary(req.file.buffer, {
    folder: 'lms_avatars',
    resource_type: 'image',
    transformation: [
      { width: 400, height: 400, crop: 'fill', gravity: 'face' },
      { quality: 'auto', fetch_format: 'auto' }
    ]
  });

  // Remove existing avatar from Cloudinary if it exists
  if (user.avatar?.publicId) {
    await deleteFromCloudinary(user.avatar.publicId, 'image');
  }

  user.avatar = {
    url: uploadResult.secure_url,
    publicId: uploadResult.public_id
  };

  await user.save({ validateBeforeSave: false });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        avatar: user.avatar
      },
      'Avatar updated successfully'
    )
  );
});

/**
 * Change User Password
 * PUT /api/v1/users/change-password
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    throw new ApiError(400, 'Both old password and new password are required');
  }

  if (newPassword.length < 8) {
    throw new ApiError(400, 'New password must be at least 8 characters long');
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const isPasswordValid = await user.comparePassword(oldPassword);
  if (!isPasswordValid) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Password changed successfully'));
});

/**
 * Get Public Instructor Profile & published courses
 * GET /api/v1/users/instructor/:id
 */
export const getInstructorProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const instructor = await User.findOne({
    _id: id,
    role: 'instructor'
  }).select('name avatar bio createdAt');

  if (!instructor) {
    throw new ApiError(404, 'Instructor not found');
  }

  const courses = await Course.find({
    instructor: id,
    status: 'published'
  }).select('title slug thumbnail price discountedPrice averageRating totalRatings enrolledStudentsCount category level');

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        instructor,
        courses
      },
      'Instructor profile fetched successfully'
    )
  );
});
