import { Router } from 'express';
import {
  getPlatformAnalytics,
  getAllUsers,
  updateUserStatus,
  moderateCourse
} from '../controllers/admin.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = Router();

// Strictly protect all admin routes to Admin role
router.use(verifyJWT, authorizeRoles('admin'));

router.get('/analytics', getPlatformAnalytics);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', updateUserStatus);
router.patch('/courses/:id/moderate', moderateCourse);

export default router;
