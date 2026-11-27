import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import connectDB from './config/db.js';
import { initRedis, redisClient } from './config/redis.js';
import mongoose from 'mongoose';

const PORT = process.env.PORT || 5000;

// Initialize Databases and Caches
const startServer = async () => {
  console.log('🔄 Initializing LinKa dependencies...');

  // Connect MongoDB
  await connectDB();

  // Initialize Redis client
  initRedis();

  const server = app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 LinKa API Server live in [${process.env.NODE_ENV || 'development'}] mode`);
    console.log(`📡 Port: ${PORT}`);
    console.log(`🔗 Health Check: http://localhost:${PORT}/health`);
    console.log(`====================================================`);
  });

  // Graceful Shutdown Handler
  const shutdown = (signal) => {
    console.log(`\n🛑 ${signal} received. Closing connections gracefully...`);
    server.close(async () => {
      try {
        if (mongoose.connection.readyState === 1) {
          await mongoose.connection.close();
          console.log('🍃 MongoDB connection closed.');
        }
        if (redisClient) {
          redisClient.disconnect();
          console.log('⚡ Redis client disconnected.');
        }
      } catch (err) {
        console.error('Error during shutdown:', err);
      } finally {
        process.exit(0);
      }
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    console.error('💥 Unhandled Rejection:', reason);
  });

  process.on('uncaughtException', (err) => {
    console.error('💥 Uncaught Exception:', err);
    shutdown('UNCAUGHT_EXCEPTION');
  });
};

startServer();
