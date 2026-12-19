import { Router } from 'express';
import {
  createLecture,
  updateLecture,
  deleteLecture
} from '../controllers/lecture.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';

const router = Router({ mergeParams: true });

// Protect all lecture management endpoints to Instructor / Admin
router.use(verifyJWT, authorizeRoles('instructor', 'admin'));

router.post(
  '/',
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'resource', maxCount: 1 }
  ]),
  createLecture
);

router.put('/:lectureId', updateLecture);
router.delete('/:lectureId', deleteLecture);

export default router;
