import { Lecture } from '../models/lecture.model.js';
import { Section } from '../models/section.model.js';
import { Course } from '../models/course.model.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { checkCourseOwnership } from './course.controller.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../services/cloudinary.service.js';

/**
 * Upload video and create a lecture inside a section
 * POST /api/v1/courses/:courseId/sections/:sectionId/lectures
 */
export const createLecture = asyncHandler(async (req, res) => {
  const { courseId, sectionId } = req.params;
  const { title, isPreviewFree } = req.body;

  if (!title?.trim()) {
    throw new ApiError(400, 'Lecture title is required');
  }

  const course = await Course.findById(courseId);
  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  checkCourseOwnership(course, req.user);

  const section = await Section.findOne({ _id: sectionId, courseId });
  if (!section) {
    throw new ApiError(404, 'Section not found for this course');
  }

  const videoFile = req.files?.video?.[0];
  if (!videoFile) {
    throw new ApiError(400, 'Lecture video file is required');
  }

  // Upload video stream to Cloudinary
  const videoUploadResult = await uploadToCloudinary(videoFile.buffer, {
    folder: 'lms_lectures',
    resource_type: 'video'
  });

  const durationInSeconds = Math.round(videoUploadResult.duration || 0);

  // Optional PDF / study material resource upload
  const resources = [];
  const resourceFile = req.files?.resource?.[0];
  if (resourceFile) {
    const resourceUploadResult = await uploadToCloudinary(resourceFile.buffer, {
      folder: 'lms_resources',
      resource_type: 'raw'
    });

    resources.push({
      title: resourceFile.originalname,
      fileUrl: resourceUploadResult.secure_url,
      publicId: resourceUploadResult.public_id,
      fileType: 'pdf'
    });
  }

  const existingLecturesCount = await Lecture.countDocuments({ sectionId });

  const lecture = await Lecture.create({
    title: title.trim(),
    sectionId,
    courseId,
    videoUrl: videoUploadResult.secure_url,
    videoPublicId: videoUploadResult.public_id,
    duration: durationInSeconds,
    isPreviewFree: isPreviewFree === 'true' || isPreviewFree === true,
    order: existingLecturesCount + 1,
    resources
  });

  // Link lecture to section and update course totalDuration
  section.lectures.push(lecture._id);
  await section.save();

  await Course.findByIdAndUpdate(courseId, {
    $inc: { totalDuration: durationInSeconds }
  });

  return res
    .status(201)
    .json(new ApiResponse(201, lecture, 'Lecture uploaded and created successfully'));
});

/**
 * Update lecture metadata (title, preview status, order)
 * PUT /api/v1/courses/:courseId/sections/:sectionId/lectures/:lectureId
 */
export const updateLecture = asyncHandler(async (req, res) => {
  const { courseId, sectionId, lectureId } = req.params;
  const { title, isPreviewFree, order } = req.body;

  const course = await Course.findById(courseId);
  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  checkCourseOwnership(course, req.user);

  const lecture = await Lecture.findOne({ _id: lectureId, sectionId, courseId });
  if (!lecture) {
    throw new ApiError(404, 'Lecture not found');
  }

  if (title) lecture.title = title.trim();
  if (isPreviewFree !== undefined) {
    lecture.isPreviewFree = isPreviewFree === 'true' || isPreviewFree === true;
  }
  if (order !== undefined) lecture.order = Number(order);

  await lecture.save();

  return res
    .status(200)
    .json(new ApiResponse(200, lecture, 'Lecture updated successfully'));
});

/**
 * Delete lecture, associated video, and PDF notes
 * DELETE /api/v1/courses/:courseId/sections/:sectionId/lectures/:lectureId
 */
export const deleteLecture = asyncHandler(async (req, res) => {
  const { courseId, sectionId, lectureId } = req.params;

  const course = await Course.findById(courseId);
  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  checkCourseOwnership(course, req.user);

  const lecture = await Lecture.findOne({ _id: lectureId, sectionId, courseId });
  if (!lecture) {
    throw new ApiError(404, 'Lecture not found');
  }

  // Delete video and PDF notes from Cloudinary
  if (lecture.videoPublicId) {
    await deleteFromCloudinary(lecture.videoPublicId, 'video');
  }

  for (const item of lecture.resources || []) {
    if (item.publicId) {
      await deleteFromCloudinary(item.publicId, 'raw');
    }
  }

  // Subtract lecture duration from total course duration
  const durationToSubtract = lecture.duration || 0;
  await Course.findByIdAndUpdate(courseId, {
    $inc: { totalDuration: -durationToSubtract }
  });

  // Remove from section
  await Section.findByIdAndUpdate(sectionId, {
    $pull: { lectures: lectureId }
  });

  await Lecture.findByIdAndDelete(lectureId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Lecture deleted successfully'));
});
