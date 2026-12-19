import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import courseRoutes from './course.routes.js';
import orderRoutes from './order.routes.js';
import progressRoutes from './progress.routes.js';
import reviewRoutes from './review.routes.js';
import instructorRoutes from './instructor.routes.js';
import adminRoutes from './admin.routes.js';

const router = Router();

// Master API index
router.get('/', (req, res) => {
  res.json({
    message: 'Welcome to LMS API v1',
    status: 'active'
  });
});

// Mount modules
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/courses', courseRoutes);
router.use('/orders', orderRoutes);
router.use('/progress', progressRoutes);
router.use('/reviews', reviewRoutes);
router.use('/instructor', instructorRoutes);
router.use('/admin', adminRoutes);

export default router;
