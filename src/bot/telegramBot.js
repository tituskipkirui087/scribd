const { Telegraf } = require('telegraf');
const fs = require('fs');
const path = require('path');
const config = require('../config');
const PdfFile = require('../models/PdfFile');
const { generateTitle, generateDescription, cleanFileName } = require('../utils/titleGenerator');

const bot = new Telegraf(config.telegramBotToken);

/**
 * Ensure downloads directory exists
 */
function ensureDownloadDir() {
  const dir = config.downloadsDir;
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Start command handler
 */
bot.start(async (ctx) => {
  const welcomeMessage = `
👋 *Welcome to Scribd Uploader Bot!*

I'll help you upload PDF documents to Scribd automatically.

📋 *How to use:*
1️⃣ Send me a PDF file
2️⃣ I'll download it
3️⃣ Generate a unique title
4️⃣ Save it to queue
5️⃣ Auto-upload every 10 minutes

⚡ *Status:* The bot runs 24/7 on VPS

❓ Type /help for more info
  `;
  
  await ctx.replyWithMarkdown(welcomeMessage);
});

/**
 * Help command handler
 */
bot.help(async (ctx) => {
  const helpMessage = `
📖 *Help - Scribd Uploader Bot*

*Commands:*
/start - Start the bot
/help - Show this help message
/status - Check queue status
/cancel - Cancel pending uploads

*How it works:*
1. Send any PDF file to the bot
2. Bot downloads and stores it
3. Cron job runs every 10 mins
4. Uploads to Scribd automatically

*Limits:*
- Max file size: ${config.maxFileSizeMB}MB
- Format: PDF only
  `;
  
  await ctx.replyWithMarkdown(helpMessage);
});

/**
 * Status command - show queue status
 */
bot.command('status', async (ctx) => {
  try {
    const pending = await PdfFile.countDocuments({ status: 'pending' });
    const uploading = await PdfFile.countDocuments({ status: 'uploading' });
    const uploaded = await PdfFile.countDocuments({ status: 'uploaded' });
    const failed = await PdfFile.countDocuments({ status: 'failed' });
    
    const statusMessage = `
📊 *Queue Status*

⏳ Pending: ${pending}
📤 Uploading: ${uploading}
✅ Uploaded: ${uploaded}
❌ Failed: ${failed}
    `;
    
    await ctx.replyWithMarkdown(statusMessage);
  } catch (error) {
    console.error('[Bot] Status error:', error);
    await ctx.reply('Error fetching status');
  }
});

/**
 * Handle PDF documents
 */
bot.on('document', async (ctx) => {
  try {
    const document = ctx.message.document;
    
    // Check if it's a PDF
    if (!document.file_name.toLowerCase().endsWith('.pdf')) {
      await ctx.reply('❌ Please send only PDF files');
      return;
    }
    
    // Check file size
    const maxSizeBytes = config.maxFileSizeMB * 1024 * 1024;
    if (document.file_size > maxSizeBytes) {
      await ctx.reply(`❌ File too large. Max size: ${config.maxFileSizeMB}MB`);
      return;
    }
    
    // Get file from Telegram
    await ctx.reply('📥 Downloading file...');
    
    const file = await ctx.telegram.getFile(document.file_id);
    const fileUrl = `https://api.telegram.org/file/bot${config.telegramBotToken}/${file.file_path}`;
    
    // Generate unique filename
    const cleanName = cleanFileName(document.file_name);
    const uniqueName = `${Date.now()}-${cleanName}.pdf`;
    const localPath = path.join(config.downloadsDir, uniqueName);
    
    // Download file
    const fileResponse = await fetch(fileUrl);
    const buffer = await fileResponse.arrayBuffer();
    fs.writeFileSync(localPath, Buffer.from(buffer));
    
    await ctx.reply('✅ File downloaded! Generating metadata...');
    
    // Generate title and description
    const title = generateTitle(document.file_name);
    const description = generateDescription(document.file_name, document.file_size);
    
    // Save to MongoDB
    const pdfRecord = new PdfFile({
      telegramFileId: document.file_id,
      telegramFileName: document.file_name,
      telegramFileSize: document.file_size,
      localFilePath: localPath,
      originalFileName: document.file_name,
      title: title,
      description: description,
      status: 'pending',
      uploadedBy: ctx.from.id,
      chatId: ctx.chat.id
    });
    
    await pdfRecord.save();
    
    await ctx.reply(`
✅ *File Queued for Upload!*

📄 *Title:* ${title}
📊 *Size:* ${(document.file_size / 1024 / 1024).toFixed(2)} MB

⏰ Will be uploaded in the next batch (every 10 mins)
    `, { parse_mode: 'Markdown' });
    
    console.log(`[Bot] New PDF queued: ${title}`);
    
  } catch (error) {
    console.error('[Bot] Document handling error:', error);
    await ctx.reply('❌ Error processing file. Please try again.');
  }
});

/**
 * Handle /cancel command - delete pending files
 */
bot.command('cancel', async (ctx) => {
  try {
    const result = await PdfFile.deleteMany({ 
      status: 'pending',
      uploadedBy: ctx.from.id 
    });
    
    await ctx.reply(`🗑️ Removed ${result.deletedCount} pending files`);
  } catch (error) {
    console.error('[Bot] Cancel error:', error);
    await ctx.reply('Error cancelling uploads');
  }
});

/**
 * Start the bot
 */
async function startBot() {
  ensureDownloadDir();
  
  console.log('[Bot] Starting Telegram bot...');
  
  bot.launch()
    .then(() => {
      console.log('[Bot] ✅ Bot started successfully');
    })
    .catch((error) => {
      console.error('[Bot] ❌ Bot start error:', error);
    });
  
  // Enable graceful stop
  process.once('SIGINT', () => {
    bot.stop('SIGINT');
    console.log('[Bot] Bot stopped');
  });
  
  process.once('SIGTERM', () => {
    bot.stop('SIGTERM');
    console.log('[Bot] Bot stopped');
  });
}

module.exports = {
  startBot
};
