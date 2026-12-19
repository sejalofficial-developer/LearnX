import { Router } from 'express';
import {
  createSection,
  updateSection,
  deleteSection
} from '../controllers/section.controller.js';
import lectureRoutes from './lecture.routes.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = Router({ mergeParams: true });

// Nested lectures router
router.use('/:sectionId/lectures', lectureRoutes);

// Section management routes (Instructor / Admin only)
router.use(verifyJWT, authorizeRoles('instructor', 'admin'));

router.post('/', createSection);
router.put('/:sectionId', updateSection);
router.delete('/:sectionId', deleteSection);

export default router;
