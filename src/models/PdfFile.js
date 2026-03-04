const mongoose = require('mongoose');

const pdfFileSchema = new mongoose.Schema({
  // Telegram file info
  telegramFileId: {
    type: String,
    required: true,
    unique: true
  },
  telegramFileName: {
    type: String,
    required: true
  },
  telegramFileSize: {
    type: Number,
    required: true
  },
  
  // Local file info
  localFilePath: {
    type: String,
    required: true
  },
  originalFileName: {
    type: String,
    required: true
  },
  
  // Generated metadata
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  
  // Upload status
  status: {
    type: String,
    enum: ['pending', 'uploading', 'uploaded', 'failed'],
    default: 'pending'
  },
  
  // Scribd upload info
  scribdUrl: {
    type: String,
    default: null
  },
  scribdDocumentId: {
    type: String,
    default: null
  },
  
  // Error tracking
  errorMessage: {
    type: String,
    default: null
  },
  
  // Telegram user info
  uploadedBy: {
    type: Number,
    required: true
  },
  chatId: {
    type: Number,
    required: true
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  uploadedAt: {
    type: Date,
    default: null
  },
  processedAt: {
    type: Date,
    default: null
  }
});

// Index for efficient querying
pdfFileSchema.index({ status: 1, createdAt: 1 });
pdfFileSchema.index({ scribdDocumentId: 1 });

module.exports = mongoose.model('PdfFile', pdfFileSchema);
