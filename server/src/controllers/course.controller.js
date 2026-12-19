import { Course } from '../models/course.model.js';
import { Section } from '../models/section.model.js';
import { Lecture } from '../models/lecture.model.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateSlug } from '../utils/slug.utils.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../services/cloudinary.service.js';

// Helper function to check course modification ownership
export const checkCourseOwnership = (course, user) => {
  if (user.role === 'admin') return true;
  if (course.instructor.toString() !== user._id.toString()) {
    throw new ApiError(403, 'Unauthorized: You are not the instructor of this course');
  }
  return true;
};

/**
 * Create a new course draft
 * POST /api/v1/courses
 */
export const createCourse = asyncHandler(async (req, res) => {
  const {
    title,
    subtitle,
    description,
    category,
    level,
    language,
    price,
    discountedPrice
  } = req.body;

  if (!title || !description || !category || price === undefined) {
    throw new ApiError(400, 'Title, description, category, and price are required');
  }

  if (!req.file) {
    throw new ApiError(400, 'Course thumbnail image is required');
  }

  // Upload thumbnail to Cloudinary
  const uploadResult = await uploadToCloudinary(req.file.buffer, {
    folder: 'lms_thumbnails',
    resource_type: 'image',
    transformation: [
      { width: 1280, height: 720, crop: 'fill' },
      { quality: 'auto', fetch_format: 'auto' }
    ]
  });

  const slug = generateSlug(title);

  const course = await Course.create({
    title: title.trim(),
    slug,
    subtitle: subtitle?.trim() || '',
    description: description.trim(),
    category: category.trim(),
    level: level || 'Beginner',
    language: language || 'English',
    price: Number(price),
    discountedPrice: discountedPrice ? Number(discountedPrice) : undefined,
    thumbnail: {
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id
    },
    instructor: req.user._id,
    status: 'draft'
  });

  return res
    .status(201)
    .json(new ApiResponse(201, course, 'Course draft created successfully'));
});

/**
 * Get all published courses with pagination, search & filters
 * GET /api/v1/courses
 */
export const getAllCourses = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search,
    category,
    level,
    minPrice,
    maxPrice,
    sort
  } = req.query;

  const query = { status: 'published' };

  // Full text or regex search on title and description
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } }
    ];
  }

  if (category && category !== 'All') {
    query.category = { $regex: new RegExp(`^${category}$`, 'i') };
  }

  if (level && level !== 'All Levels') {
    query.level = level;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};
    if (minPrice !== undefined) query.price.$gte = Number(minPrice);
    if (maxPrice !== undefined) query.price.$lte = Number(maxPrice);
  }

  // Sorting
  let sortOption = { createdAt: -1 }; // default newest
  if (sort === 'price-low') sortOption = { price: 1 };
  if (sort === 'price-high') sortOption = { price: -1 };
  if (sort === 'highest-rated') sortOption = { averageRating: -1 };
  if (sort === 'popular') sortOption = { enrolledStudentsCount: -1 };

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const totalCourses = await Course.countDocuments(query);
  const courses = await Course.find(query)
    .populate('instructor', 'name avatar')
    .sort(sortOption)
    .skip(skip)
    .limit(limitNum)
    .select('-sections');

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        courses,
        pagination: {
          totalCourses,
          totalPages: Math.ceil(totalCourses / limitNum),
          currentPage: pageNum,
          limit: limitNum
        }
      },
      'Courses fetched successfully'
    )
  );
});

/**
 * Get course details by slug with syllabus protection
 * GET /api/v1/courses/:slug
 */
export const getCourseBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  const course = await Course.findOne({ slug })
    .populate('instructor', 'name avatar bio')
    .populate({
      path: 'sections',
      options: { sort: { order: 1 } },
      populate: {
        path: 'lectures',
        options: { sort: { order: 1 } }
      }
    });

  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  // Check if current user is enrolled, owner, or admin
  const isOwner = req.user && course.instructor._id.toString() === req.user._id.toString();
  const isAdmin = req.user && req.user.role === 'admin';
  const isEnrolled = req.user && req.user.enrolledCourses?.some(
    (cId) => cId.toString() === course._id.toString()
  );

  const hasFullAccess = isOwner || isAdmin || isEnrolled;

  // Protect lecture video URLs if user does not have full access
  const courseData = course.toObject();
  if (!hasFullAccess) {
    courseData.sections = courseData.sections.map((section) => ({
      ...section,
      lectures: section.lectures.map((lecture) => {
        if (!lecture.isPreviewFree) {
          const { videoUrl, videoPublicId, audioUrl, resources, ...publicLectureData } = lecture;
          return {
            ...publicLectureData,
            videoLocked: true
          };
        }
        return lecture;
      })
    }));
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        course: courseData,
        hasFullAccess
      },
      'Course details fetched successfully'
    )
  );
});

/**
 * Get all courses authored by the logged-in instructor
 * GET /api/v1/courses/instructor/my-courses
 */
export const getInstructorCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find({ instructor: req.user._id })
    .populate('sections', 'title order')
    .sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(200, courses, 'Instructor courses retrieved successfully')
  );
});

/**
 * Update course details
 * PUT /api/v1/courses/:id
 */
export const updateCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const course = await Course.findById(id);

  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  checkCourseOwnership(course, req.user);

  const {
    title,
    subtitle,
    description,
    category,
    level,
    language,
    price,
    discountedPrice
  } = req.body;

  if (title && title.trim() !== course.title) {
    course.title = title.trim();
    course.slug = generateSlug(title);
  }

  if (subtitle !== undefined) course.subtitle = subtitle.trim();
  if (description !== undefined) course.description = description.trim();
  if (category !== undefined) course.category = category.trim();
  if (level !== undefined) course.level = level;
  if (language !== undefined) course.language = language;
  if (price !== undefined) course.price = Number(price);
  if (discountedPrice !== undefined) course.discountedPrice = Number(discountedPrice);

  // If new thumbnail is uploaded
  if (req.file) {
    const uploadResult = await uploadToCloudinary(req.file.buffer, {
      folder: 'lms_thumbnails',
      resource_type: 'image',
      transformation: [
        { width: 1280, height: 720, crop: 'fill' },
        { quality: 'auto', fetch_format: 'auto' }
      ]
    });

    if (course.thumbnail?.publicId) {
      await deleteFromCloudinary(course.thumbnail.publicId, 'image');
    }

    course.thumbnail = {
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id
    };
  }

  await course.save();

  return res
    .status(200)
    .json(new ApiResponse(200, course, 'Course updated successfully'));
});

/**
 * Toggle Course publish status (Draft <-> Published)
 * PATCH /api/v1/courses/:id/publish
 */
export const togglePublishCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const course = await Course.findById(id).populate({
    path: 'sections',
    populate: { path: 'lectures' }
  });

  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  checkCourseOwnership(course, req.user);

  if (course.status === 'draft') {
    // Validate curriculum completeness before publishing
    const totalLectures = course.sections.reduce(
      (acc, sec) => acc + (sec.lectures?.length || 0),
      0
    );

    if (course.sections.length === 0 || totalLectures === 0) {
      throw new ApiError(
        400,
        'Cannot publish a course without at least one section and one lecture'
      );
    }

    course.status = 'published';
  } else {
    course.status = 'draft';
  }

  await course.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      { status: course.status },
      `Course status updated to ${course.status}`
    )
  );
});

/**
 * Delete a course and all associated sections, lectures, and Cloudinary media
 * DELETE /api/v1/courses/:id
 */
export const deleteCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const course = await Course.findById(id).populate({
    path: 'sections',
    populate: { path: 'lectures' }
  });

  if (!course) {
    throw new ApiError(404, 'Course not found');
  }

  checkCourseOwnership(course, req.user);

  // 1. Delete course thumbnail
  if (course.thumbnail?.publicId) {
    await deleteFromCloudinary(course.thumbnail.publicId, 'image');
  }

  // 2. Delete all section lectures & Cloudinary videos/attachments
  for (const section of course.sections) {
    if (section.lectures?.length > 0) {
      for (const lecture of section.lectures) {
        if (lecture.videoPublicId) {
          await deleteFromCloudinary(lecture.videoPublicId, 'video');
        }
        for (const resource of lecture.resources || []) {
          if (resource.publicId) {
            await deleteFromCloudinary(resource.publicId, 'raw');
          }
        }
        await Lecture.findByIdAndDelete(lecture._id);
      }
    }
    await Section.findByIdAndDelete(section._id);
  }

  await Course.findByIdAndDelete(id);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Course and all curriculum media removed successfully'));
});
