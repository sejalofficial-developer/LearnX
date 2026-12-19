import { Section } from '../models/section.model.js';
import { Course } from '../models/course.model.js';
import { Lecture } from '../models/lecture.model.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { checkCourseOwnership } from './course.controller.js';
import { deleteFromCloudinary } from '../services/cloudinary.service.js';

/**
 * Add a new section to a course
 * POST /api/v1/courses/:courseId/sections
 */
export const createSection = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const { title } = req.body;

  if (!title?.trim()) {
    throw new ApiError(400, 'Section title is required');
  }

  const course = await Course.findById(courseId);
  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  checkCourseOwnership(course, req.user);

  const existingSectionsCount = await Section.countDocuments({ courseId });

  const section = await Section.create({
    title: title.trim(),
    courseId,
    order: existingSectionsCount + 1,
    lectures: []
  });

  course.sections.push(section._id);
  await course.save();

  return res
    .status(201)
    .json(new ApiResponse(201, section, 'Section created successfully'));
});

/**
 * Update section details (title or reordering)
 * PUT /api/v1/courses/:courseId/sections/:sectionId
 */
export const updateSection = asyncHandler(async (req, res) => {
  const { courseId, sectionId } = req.params;
  const { title, order } = req.body;

  const course = await Course.findById(courseId);
  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  checkCourseOwnership(course, req.user);

  const section = await Section.findOne({ _id: sectionId, courseId });
  if (!section) {
    throw new ApiError(404, 'Section not found for this course');
  }

  if (title) section.title = title.trim();
  if (order !== undefined) section.order = Number(order);

  await section.save();

  return res
    .status(200)
    .json(new ApiResponse(200, section, 'Section updated successfully'));
});

/**
 * Delete a section and all its child lectures
 * DELETE /api/v1/courses/:courseId/sections/:sectionId
 */
export const deleteSection = asyncHandler(async (req, res) => {
  const { courseId, sectionId } = req.params;

  const course = await Course.findById(courseId);
  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  checkCourseOwnership(course, req.user);

  const section = await Section.findOne({ _id: sectionId, courseId }).populate('lectures');
  if (!section) {
    throw new ApiError(404, 'Section not found');
  }

  let durationToSubtract = 0;

  // Cleanup all lectures in this section
  for (const lecture of section.lectures) {
    durationToSubtract += lecture.duration || 0;
    if (lecture.videoPublicId) {
      await deleteFromCloudinary(lecture.videoPublicId, 'video');
    }
    for (const resItem of lecture.resources || []) {
      if (resItem.publicId) {
        await deleteFromCloudinary(resItem.publicId, 'raw');
      }
    }
    await Lecture.findByIdAndDelete(lecture._id);
  }

  // Remove section reference from course and update totalDuration
  await Course.findByIdAndUpdate(courseId, {
    $pull: { sections: sectionId },
    $inc: { totalDuration: -durationToSubtract }
  });

  await Section.findByIdAndDelete(sectionId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Section and associated lectures deleted successfully'));
});
