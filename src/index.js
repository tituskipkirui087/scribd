const mongoose = require('mongoose');
const config = require('./config');
const { startBot } = require('./bot/telegramBot');
const { startScheduler, stopScheduler } = require('./services/scheduler');

/**
 * Connect to MongoDB
 */
async function connectDB() {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log('✅ MongoDB connected');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
}

/**
 * Graceful shutdown handler
 */
async function gracefulShutdown(signal) {
  console.log(`\n🛑 Received ${signal}, shutting down gracefully...`);
  
  try {
    await stopScheduler();
    await mongoose.connection.close();
    console.log('✅ All connections closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
}

/**
 * Main application entry point
 */
async function main() {
  console.log('🚀 Starting Scribd Telegram Bot...\n');
  
  // Connect to MongoDB
  await connectDB();
  
  // Start Telegram Bot
  await startBot();
  
  // Start Cron Scheduler
  startScheduler();
  
  // Handle graceful shutdown
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  
  console.log('\n✨ All services started successfully!');
}

// Run the application
main().catch((error) => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
