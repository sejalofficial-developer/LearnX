import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { errorHandler } from './middlewares/error.middleware.js';
import { ApiError } from './utils/ApiError.js';
import { ApiResponse } from './utils/ApiResponse.js';

const app = express();

// Security HTTP headers
app.use(helmet());

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Global Rate Limiter to prevent DoS / brute force
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes'
  }
});
app.use('/api', limiter);

// CORS configuration for HTTP-only cookies & frontend requests
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:3000'
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error('Blocked by CORS policy'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  })
);

// Body parsers & Cookie parser
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(cookieParser());

// Server Health Check
app.get('/api/v1/health', (req, res) => {
  return res.status(200).json(
    new ApiResponse(200, {
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      status: 'OK',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    }, 'LMS Server is healthy and operational')
  );
});

// Database connection readiness check for all API calls
app.use('/api/v1', (req, res, next) => {
  if (req.path === '/health' || req.path === '/') return next();
  if (mongoose.connection.readyState !== 1) {
    return next(
      new ApiError(
        503,
        'Database connection is offline. Please start your local MongoDB service or set your MongoDB Atlas connection string in server/.env.'
      )
    );
  }
  next();
});

// Import route aggregators (we will plug routers in subsequent steps)
import apiRoutes from './routes/index.js';
app.use('/api/v1', apiRoutes);

// Catch 404 routes
app.use('*', (req, res, next) => {
  next(new ApiError(404, `Cannot find route ${req.originalUrl} on this server`));
});

// Centralized Error Handling Middleware
app.use(errorHandler);

export default app;
