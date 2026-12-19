import { Progress } from '../models/progress.model.js';
import { Course } from '../models/course.model.js';
import { Section } from '../models/section.model.js';
import { Lecture } from '../models/lecture.model.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateCertificatePDFBuffer, issueCertificate } from '../services/certificate.service.js';

/**
 * Get Student Progress for a Course
 * GET /api/v1/progress/:courseId
 */
export const getCourseProgress = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  const isEnrolled = req.user.enrolledCourses?.some(
    (cId) => cId.toString() === courseId.toString()
  );
  if (!isEnrolled && req.user.role !== 'admin') {
    throw new ApiError(403, 'You must be enrolled in this course to view progress');
  }

  let progress = await Progress.findOne({ userId: req.user._id, courseId });
  if (!progress) {
    progress = await Progress.create({
      userId: req.user._id,
      courseId,
      completedLectures: [],
      progressPercentage: 0
    });
  }

  // Get total lectures in course
  const totalLectures = await Lecture.countDocuments({ courseId });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        progress,
        totalLectures,
        completedCount: progress.completedLectures.length
      },
      'Progress fetched successfully'
    )
  );
});

/**
 * Toggle Lecture Completion Status
 * POST /api/v1/progress/:courseId/toggle-lecture
 */
export const toggleLectureProgress = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const { lectureId } = req.body;

  if (!lectureId) {
    throw new ApiError(400, 'Lecture ID is required');
  }

  const isEnrolled = req.user.enrolledCourses?.some(
    (cId) => cId.toString() === courseId.toString()
  );
  if (!isEnrolled && req.user.role !== 'admin') {
    throw new ApiError(403, 'You must be enrolled in this course to track progress');
  }

  const course = await Course.findById(courseId).populate('instructor', 'name');
  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  let progress = await Progress.findOne({ userId: req.user._id, courseId });
  if (!progress) {
    progress = new Progress({
      userId: req.user._id,
      courseId,
      completedLectures: [],
      progressPercentage: 0
    });
  }

  const lectureIndex = progress.completedLectures.findIndex(
    (item) => item.lectureId.toString() === lectureId.toString()
  );

  let isNowCompleted = false;
  if (lectureIndex > -1) {
    // Unmark
    progress.completedLectures.splice(lectureIndex, 1);
    isNowCompleted = false;
  } else {
    // Mark as completed
    progress.completedLectures.push({
      lectureId,
      completedAt: new Date()
    });
    isNowCompleted = true;
  }

  // Recalculate progress percentage
  const totalLectures = await Lecture.countDocuments({ courseId });
  const completedCount = progress.completedLectures.length;

  const newPercentage =
    totalLectures > 0 ? Math.round((completedCount / totalLectures) * 100) : 0;

  progress.progressPercentage = newPercentage;

  // Handle 100% course completion
  if (newPercentage === 100 && !progress.isCompleted) {
    progress.isCompleted = true;
    progress.certificateIssuedAt = new Date();

    // Set download URL
    progress.certificateUrl = `/api/v1/progress/${courseId}/certificate/download`;
  } else if (newPercentage < 100) {
    progress.isCompleted = false;
  }

  await progress.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        progress,
        lectureId,
        isLectureCompleted: isNowCompleted,
        totalLectures,
        completedCount
      },
      'Lecture progress updated successfully'
    )
  );
});

/**
 * Direct Stream of PDF Certificate
 * GET /api/v1/progress/:courseId/certificate/download
 */
export const downloadCertificatePDF = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  const course = await Course.findById(courseId).populate('instructor', 'name');
  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  const progress = await Progress.findOne({ userId: req.user._id, courseId });
  const totalLectures = await Lecture.countDocuments({ courseId });
  const isFinished =
    progress?.isCompleted ||
    (totalLectures > 0 && progress?.completedLectures?.length >= totalLectures);

  if (!isFinished) {
    throw new ApiError(
      400,
      'You must complete 100% of the course lectures before downloading your certificate'
    );
  }

  const certificateId = `CERT-${course._id.toString().slice(-6).toUpperCase()}-${req.user._id.toString().slice(-6).toUpperCase()}`;

  const pdfBuffer = await generateCertificatePDFBuffer({
    studentName: req.user.name,
    courseTitle: course.title,
    instructorName: course.instructor?.name || 'Authorized Instructor',
    certificateId,
    issueDate: progress?.certificateIssuedAt || new Date()
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="LearnX-Certificate-${course.slug || 'course'}.pdf"`
  );
  return res.send(pdfBuffer);
});

/**
 * Fetch or Generate Course Completion Certificate
 * GET /api/v1/progress/:courseId/certificate
 */
export const getCertificate = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  const progress = await Progress.findOne({ userId: req.user._id, courseId });
  const totalLectures = await Lecture.countDocuments({ courseId });
  const isFinished =
    progress?.isCompleted ||
    (totalLectures > 0 && progress?.completedLectures?.length >= totalLectures);

  if (!isFinished) {
    throw new ApiError(
      400,
      'You must complete 100% of the course lectures before generating your certificate'
    );
  }

  const course = await Course.findById(courseId).populate('instructor', 'name');
  const directDownloadUrl = `/api/v1/progress/${courseId}/certificate/download`;

  if (!progress.certificateUrl) {
    progress.certificateUrl = directDownloadUrl;
    progress.certificateIssuedAt = new Date();
    await progress.save();
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        certificateUrl: directDownloadUrl,
        downloadUrl: directDownloadUrl,
        certificateIssuedAt: progress.certificateIssuedAt || new Date()
      },
      'Certificate retrieved successfully'
    )
  );
});
