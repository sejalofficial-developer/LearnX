import { Router } from 'express';
import {
  createCourse,
  getAllCourses,
  getCourseBySlug,
  getInstructorCourses,
  updateCourse,
  togglePublishCourse,
  deleteCourse
} from '../controllers/course.controller.js';
import sectionRoutes from './section.routes.js';
import { verifyJWT, optionalVerifyJWT } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';

const router = Router();

// Nested sections router: /api/v1/courses/:courseId/sections
router.use('/:courseId/sections', sectionRoutes);

// Public Catalog & Details
router.get('/', getAllCourses);
router.get('/:slug', optionalVerifyJWT, getCourseBySlug);

// Instructor / Admin Protected Routes
router.get(
  '/instructor/my-courses',
  verifyJWT,
  authorizeRoles('instructor', 'admin'),
  getInstructorCourses
);

router.post(
  '/',
  verifyJWT,
  authorizeRoles('instructor', 'admin'),
  upload.single('thumbnail'),
  createCourse
);

router.put(
  '/:id',
  verifyJWT,
  authorizeRoles('instructor', 'admin'),
  upload.single('thumbnail'),
  updateCourse
);

router.patch(
  '/:id/publish',
  verifyJWT,
  authorizeRoles('instructor', 'admin'),
  togglePublishCourse
);

router.delete(
  '/:id',
  verifyJWT,
  authorizeRoles('instructor', 'admin'),
  deleteCourse
);

export default router;
