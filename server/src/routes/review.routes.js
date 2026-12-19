import { Router } from 'express';
import {
  addOrUpdateReview,
  getCourseReviews
} from '../controllers/review.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';

const router = Router();

// Public review listing
router.get('/:courseId', getCourseReviews);

// Enrolled student review submission
router.post('/:courseId', verifyJWT, addOrUpdateReview);

export default router;
