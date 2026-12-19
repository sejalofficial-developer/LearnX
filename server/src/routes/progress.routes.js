import { Router } from 'express';
import {
  getCourseProgress,
  toggleLectureProgress,
  getCertificate,
  downloadCertificatePDF
} from '../controllers/progress.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(verifyJWT);

router.get('/:courseId', getCourseProgress);
router.post('/:courseId/toggle-lecture', toggleLectureProgress);
router.get('/:courseId/certificate/download', downloadCertificatePDF);
router.get('/:courseId/certificate', getCertificate);

export default router;
