const cron = require('node-cron');
const PdfFile = require('../models/PdfFile');
const scribdUploader = require('./scribdUploader');
const config = require('../config');

let isProcessing = false;

/**
 * Process pending PDF uploads
 */
async function processPendingUploads() {
  // Prevent concurrent processing
  if (isProcessing) {
    console.log('[Scheduler] Already processing, skipping...');
    return;
  }
  
  isProcessing = true;
  
  try {
    // Find one pending PDF
    const pendingPdf = await PdfFile.findOne({ status: 'pending' })
      .sort({ createdAt: 1 })
      .limit(1);
    
    if (!pendingPdf) {
      console.log('[Scheduler] No pending PDFs found');
      return;
    }
    
    console.log(`[Scheduler] Processing: ${pendingPdf.title}`);
    
    // Update status to uploading
    pendingPdf.status = 'uploading';
    pendingPdf.processedAt = new Date();
    await pendingPdf.save();
    
    // Upload to Scribd
    const result = await scribdUploader.uploadToScribd(
      pendingPdf.localFilePath,
      pendingPdf.title,
      pendingPdf.description
    );
    
    if (result.success) {
      // Update with Scribd info
      pendingPdf.status = 'uploaded';
      pendingPdf.scribdUrl = result.scribdUrl;
      pendingPdf.scribdDocumentId = result.scribdDocumentId;
      pendingPdf.uploadedAt = new Date();
      pendingPdf.errorMessage = null;
      
      console.log(`[Scheduler] ✅ Uploaded: ${result.scribdUrl}`);
    } else {
      // Mark as failed
      pendingPdf.status = 'failed';
      pendingPdf.errorMessage = result.error;
      
      console.log(`[Scheduler] ❌ Failed: ${result.error}`);
    }
    
    await pendingPdf.save();
    
  } catch (error) {
    console.error('[Scheduler] Error processing:', error.message);
  } finally {
    isProcessing = false;
  }
}

/**
 * Start the cron scheduler
 */
function startScheduler() {
  console.log(`[Scheduler] Starting with schedule: ${config.cronSchedule}`);
  
  // Run immediately on start (optional)
  setTimeout(processPendingUploads, 5000);
  
  // Schedule recurring task
  cron.schedule(config.cronSchedule, async () => {
    console.log('\n[Scheduler] ⏰ Cron triggered');
    await processPendingUploads();
  });
  
  console.log('[Scheduler] ✅ Scheduler started');
}

/**
 * Stop the scheduler (for graceful shutdown)
 */
async function stopScheduler() {
  console.log('[Scheduler] Stopping...');
  await scribdUploader.closeBrowser();
}

module.exports = {
  startScheduler,
  stopScheduler,
  processPendingUploads
};
