import { Router } from 'express';
import {
  signup,
  login,
  logout,
  refreshAccessToken,
  getCurrentUser
} from '../controllers/auth.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';

const router = Router();

// Public auth endpoints
router.post('/signup', signup);
router.post('/login', login);
router.post('/refresh-token', refreshAccessToken);

// Protected auth endpoints
router.post('/logout', verifyJWT, logout);
router.get('/me', verifyJWT, getCurrentUser);

export default router;
