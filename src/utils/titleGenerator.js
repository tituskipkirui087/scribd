const { v4: uuidv4 } = require('uuid');

/**
 * Generates a unique title for the PDF based on file name and random elements
 * @param {string} fileName - The original file name
 * @returns {string} Generated unique title
 */
function generateTitle(fileName) {
  // Remove file extension
  const baseName = fileName.replace(/\.pdf$/i, '').replace(/_/g, ' ');
  
  // Add unique identifier
  const uniqueId = uuidv4().substring(0, 8);
  
  // Combine base name with unique identifier
  const title = `${baseName} [${uniqueId.toUpperCase()}]`;
  
  return title;
}

/**
 * Generates a description for the PDF
 * @param {string} fileName - The original file name
 * @param {number} fileSize - File size in bytes
 * @returns {string} Generated description
 */
function generateDescription(fileName, fileSize) {
  const baseName = fileName.replace(/\.pdf$/i, '').replace(/_/g, ' ');
  
  // Format file size
  const sizeMB = (fileSize / (1024 * 1024)).toFixed(2);
  
  const description = `
📄 ${baseName}

📊 Size: ${sizeMB} MB

✨ Auto-uploaded to Scribd via Telegram Bot

#pdf #document #scribd #upload
  `.trim();
  
  return description;
}

/**
 * Extracts clean name from file
 * @param {string} fileName - The original file name
 * @returns {string} Cleaned file name
 */
function cleanFileName(fileName) {
  return fileName
    .replace(/\.pdf$/i, '')
    .replace(/[^a-zA-Z0-9\s\-_]/g, '')
    .replace(/\s+/g, '_')
    .substring(0, 100);
}

module.exports = {
  generateTitle,
  generateDescription,
  cleanFileName
};
