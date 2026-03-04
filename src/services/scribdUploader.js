const puppeteer = require('puppeteer');
const config = require('../config');

let browser = null;

/**
 * Initialize Puppeteer browser
 */
async function initBrowser() {
  if (!browser) {
    browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu'
      ]
    });
  }
  return browser;
}

/**
 * Close browser connection
 */
async function closeBrowser() {
  if (browser) {
    await browser.close();
    browser = null;
  }
}

/**
 * Login to Scribd
 * @param {Page} page - Puppeteer page instance
 */
async function loginToScribd(page) {
  console.log('[Scribd] Logging in...');
  
  await page.goto('https://www.scribd.com/login', { waitUntil: 'networkidle2', timeout: 30000 });
  
  // Enter email
  await page.waitForSelector('input[name="login"]');
  await page.type('input[name="login"]', config.scribdEmail, { delay: 50 });
  
  // Click continue or enter password
  await page.waitForSelector('input[name="password"]');
  await page.type('input[name="password"]', config.scribdPassword, { delay: 50 });
  
  // Click login button
  await page.click('button[type="submit"]');
  
  // Wait for login to complete
  await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 30000 });
  
  console.log('[Scribd] Login successful');
}

/**
 * Upload PDF to Scribd
 * @param {string} filePath - Path to the PDF file
 * @param {string} title - Document title
 * @param {string} description - Document description
 * @returns {Object} Upload result with URL and document ID
 */
async function uploadToScribd(filePath, title, description) {
  const browser = await initBrowser();
  const page = await browser.newPage();
  
  try {
    // Login first
    await loginToScribd(page);
    
    // Navigate to upload page
    console.log('[Scribd] Navigating to upload page...');
    await page.goto('https://www.scribd.com/upload_document', { waitUntil: 'networkidle2', timeout: 30000 });
    
    // Wait for file input
    await page.waitForSelector('input[type="file"]', { timeout: 10000 });
    
    // Upload file
    const fileInput = await page.$('input[type="file"]');
    await fileInput.uploadFile(filePath);
    
    console.log('[Scribd] File uploaded, waiting for processing...');
    
    // Wait for title input to appear (after upload)
    await page.waitForSelector('input[name="title"]', { timeout: 60000 });
    
    // Fill in title
    await page.type('input[name="title"]', title, { delay: 30 });
    
    // Fill in description if available
    try {
      await page.waitForSelector('textarea[name="description"]', { timeout: 5000 });
      await page.type('textarea[name="description"]', description, { delay: 30 });
    } catch (e) {
      console.log('[Scribd] Description field not found, skipping...');
    }
    
    // Click publish/upload button
    await page.click('button[data-testid="publish-button"]');
    
    console.log('[Scribd] Publishing document...');
    
    // Wait for upload to complete and get the document URL
    await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 120000 });
    
    // Get the current URL (should be the document URL)
    const currentUrl = page.url();
    const documentId = currentUrl.split('/').pop();
    
    console.log('[Scribd] Upload complete!');
    
    return {
      success: true,
      scribdUrl: currentUrl,
      scribdDocumentId: documentId
    };
    
  } catch (error) {
    console.error('[Scribd] Upload error:', error.message);
    
    // Try to get current URL even on error (might be the document page)
    try {
      const currentUrl = page.url();
      if (currentUrl.includes('scribd.com/document/')) {
        const documentId = currentUrl.split('/').pop();
        return {
          success: true,
          scribdUrl: currentUrl,
          scribdDocumentId: documentId,
          partial: true
        };
      }
    } catch (e) {
      // Ignore
    }
    
    return {
      success: false,
      error: error.message
    };
    
  } finally {
    await page.close();
  }
}

/**
 * Check if browser is initialized
 * @returns {boolean}
 */
function isBrowserReady() {
  return browser !== null;
}

module.exports = {
  initBrowser,
  closeBrowser,
  uploadToScribd,
  isBrowserReady
};
