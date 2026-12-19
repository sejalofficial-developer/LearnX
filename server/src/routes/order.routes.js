import { Router } from 'express';
import {
  createOrder,
  verifyPayment,
  getMyOrders
} from '../controllers/order.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(verifyJWT);

router.post('/create', createOrder);
router.post('/verify', verifyPayment);
router.get('/my-orders', getMyOrders);

export default router;
