import './config/env.js';
import mongoose from 'mongoose';
import app from './app.js';
import connectDB from './config/db.js';
import { startContestSyncJob } from './jobs/contestSync.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  await startContestSyncJob();

  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`[Server] Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      try {
        await mongoose.connection.close();
        process.exit(0);
      } catch (err) {
        console.error('[Server] Error closing MongoDB connection:', err.message);
        process.exit(1);
      }
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
