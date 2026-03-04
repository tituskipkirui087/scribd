require('dotenv').config();

// Build direct connection URI (without SRV) to avoid DNS issues
const mongoUri = process.env.MONGODB_URI;

// Check if using SRV connection and convert to direct if needed
let finalMongoUri = mongoUri;

if (mongoUri.includes('mongodb+srv://')) {
  // Replace +srv with direct connection
  // User needs to provide the direct connection string in .env
  // Or we try to extract cluster info
  console.log('Using SRV connection string...');
} else {
  console.log('Using direct connection string...');
}

module.exports = {
  // Telegram Bot
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
  
  // MongoDB
  mongodbUri: finalMongoUri,
  
  // Scribd
  scribdEmail: process.env.SCRIBD_EMAIL,
  scribdPassword: process.env.SCRIBD_PASSWORD,
  
  // Bot Settings
  pdfUploadPath: process.env.PDF_UPLOAD_PATH || './downloads',
  cronSchedule: process.env.CRON_SCHEDULE || '*/10 * * * *',
  maxFileSizeMB: parseInt(process.env.MAX_FILE_SIZE_MB) || 100,
  
  // Paths
  downloadsDir: process.env.PDF_UPLOAD_PATH || './downloads'
};
