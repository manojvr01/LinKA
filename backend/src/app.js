import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import linkRoutes from './routes/link.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import { handleRedirect } from './controllers/link.controller.js';
import { redirectLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import { getRedisStatus } from './config/redis.js';
import mongoose from 'mongoose';

const app = express();

// 1. Cross-Origin Resource Sharing
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((o) => o.trim())
  : ['http://localhost:5173'];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes(origin) ||
        allowedOrigins.includes('*') ||
        origin.endsWith('.vercel.app')
      ) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

// 2. Request body & URL parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Request Logging (disabled in test)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// 4. Health Check with service diagnostics
app.get('/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  const redisInfo = getRedisStatus();

  res.status(200).json({
    status: 'success',
    service: 'LinKa API Engine',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    diagnostics: {
      mongodb: dbStatus,
      caching: redisInfo,
    },
  });
});

// 5. REST API Endpoints
app.use('/api/links', linkRoutes);
app.use('/api/analytics', analyticsRoutes);

// 6. Fast Short Link Redirection: GET /:shortCode
// Pattern matches alphanumeric, hyphens, and underscores between 3 and 30 characters
app.get('/:shortCode([a-zA-Z0-9_-]{3,30})', redirectLimiter, handleRedirect);

// 7. 404 Not Found Handler
app.use((req, res) => {
  res.status(404).json({
    status: 'fail',
    message: `Cannot find route: ${req.method} ${req.originalUrl}`,
  });
});

// 8. Global Error Handler
app.use(errorHandler);

export default app;
