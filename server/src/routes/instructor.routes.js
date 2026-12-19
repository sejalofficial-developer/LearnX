import { Router } from 'express';
import { getInstructorAnalytics } from '../controllers/instructor.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = Router();

// Protect to Instructor & Admin
router.use(verifyJWT, authorizeRoles('instructor', 'admin'));

router.get('/analytics', getInstructorAnalytics);

export default router;
