import { Router } from 'express';
import {
  updateUserProfile,
  updateUserAvatar,
  changePassword,
  getInstructorProfile
} from '../controllers/user.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';

const router = Router();

// Public routes
router.get('/instructor/:id', getInstructorProfile);

// Authenticated user profile routes
router.put('/profile', verifyJWT, updateUserProfile);
router.put('/avatar', verifyJWT, upload.single('avatar'), updateUserAvatar);
router.put('/change-password', verifyJWT, changePassword);

export default router;
