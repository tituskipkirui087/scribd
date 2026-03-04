# 📚 Scribd Telegram Bot

A Telegram bot that automatically uploads PDF documents to Scribd. The bot runs 24/7 on a VPS server and processes PDFs from a queue using cron scheduling.

---

## 🏗️ Architecture Overview

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   Telegram  │────▶│    Bot       │────▶│  MongoDB    │
│   User      │     │  (Node.js)   │     │  Database   │
└─────────────┘     └──────┬───────┘     └──────┬──────┘
                           │                    │
                           ▼                    ▼
                    ┌──────────────┐     ┌─────────────┐
                    │   Downloads  │     │    Cron     │
                    │   Folder     │     │  Scheduler  │
                    └──────────────┘     └──────┬──────┘
                                                │
                                                ▼
                                         ┌─────────────┐
                                         │  Puppeteer  │
                                         │  Automation │
                                         └──────┬──────┘
                                                │
                                                ▼
                                         ┌─────────────┐
                                         │   Scribd    │
                                         │   Upload    │
                                         └─────────────┘
```

---

## 📁 Project Structure

```
scribd-telegram-bot/
├── package.json           # Dependencies and scripts
├── .env.example          # Environment variables template
├── README.md             # This file
├── src/
│   ├── index.js          # Main application entry point
│   ├── config/
│   │   └── index.js      # Configuration management
│   ├── models/
│   │   └── PdfFile.js    # MongoDB model for PDF files
│   ├── bot/
│   │   └── telegramBot.js # Telegram bot handlers
│   ├── services/
│   │   ├── scribdUploader.js # Puppeteer automation
│   │   └── scheduler.js   # Cron job scheduler
│   └── utils/
│       └── titleGenerator.js # Title/description generator
└── downloads/            # Downloaded PDF files (auto-created)
```

---

## 🔧 Component Explanation

### 1️⃣ Telegram Bot (Node.js + Telegraf)

**File:** `src/bot/telegramBot.js`

**Role:** Handles user interactions on Telegram

- **Commands:**
  - `/start` - Welcome message
  - `/help` - Help information
  - `/status` - Check queue status
  - `/cancel` - Cancel pending uploads

- **Functionality:**
  - Receives PDF files from users
  - Validates file type (PDF only)
  - Checks file size limit (100MB default)
  - Downloads files to local storage
  - Saves file metadata to MongoDB

**Why Node.js + Telegraf?**
- Non-blocking I/O for handling multiple uploads
- Telegraf is the most popular Node.js Telegram bot framework
- Easy to integrate with MongoDB and other services

---

### 2️⃣ MongoDB Database

**File:** `src/models/PdfFile.js`

**Role:** Stores all PDF file information

**Schema Fields:**
- `telegramFileId` - Unique Telegram file identifier
- `localFilePath` - Path to downloaded file
- `title` - Generated unique title
- `description` - Generated description
- `status` - pending/uploading/uploaded/failed
- `scribdUrl` - URL after successful upload
- `scribdDocumentId` - Scribd document ID
- `uploadedBy` - Telegram user ID
- `createdAt`, `uploadedAt`, `processedAt` - Timestamps

**Why MongoDB?**
- Flexible schema for document metadata
- Easy integration with Node.js (Mongoose)
- Fast queries for pending documents
- Good for 24/7 VPS operation with low resources

---

### 3️⃣ Cron Scheduler (node-cron)

**File:** `src/services/scheduler.js`

**Role:** Automates the upload process

**Schedule:** Every 10 minutes (`*/10 * * * *`)

**Process:**
1. Queries MongoDB for pending PDFs
2. Picks the oldest pending document
3. Calls Puppeteer to upload
4. Updates MongoDB with result
5. Repeats on next cron tick

**Why node-cron?**
- Simple cron syntax for scheduling
- Built-in Node.js integration
- Reliable for 24/7 VPS operation

---

### 4️⃣ Puppeteer Automation

**File:** `src/services/scribdUploader.js`

**Role:** Automates Scribd website interaction

**Process:**
1. Launches headless Chrome browser
2. Logs into Scribd with credentials
3. Navigates to upload page
4. Uploads the PDF file
5. Fills in title and description
6. Clicks publish button
7. Captures the final document URL

**Why Puppeteer?**
- Full browser automation - works like a real user
- Handles Scribd's JavaScript-heavy interface
- No need for Scribd API
- Reliable for complex web interactions

---

### 5️⃣ VPS Server (24/7 Running)

**Requirements:**
- Linux VPS (Ubuntu 20.04+ recommended)
- Node.js 18+
- MongoDB (can be local or Atlas cloud)
- 2GB+ RAM
- Stable internet connection

**Deployment:**
```bash
# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
nano .env  # Add your credentials

# Start the bot
npm start
```

---

## 🚀 How It Works (Step by Step)

### Step 1: User sends PDF to Telegram bot
```
User → /send PDF → Bot receives file
```

### Step 2: Bot downloads file
```
Bot → Downloads to ./downloads folder
```

### Step 3: Bot generates unique title/description
```
titleGenerator.js → Creates: "Document [A1B2C3D4]"
```

### Step 4: Bot saves record in MongoDB
```
status: "pending" → Saved to database
```

### Step 5: Cron runs every 10 mins
```
node-cron → Triggers scheduler job
```

### Step 6: It picks 1 pending PDF
```
MongoDB query → Oldest pending document
```

### Step 7: Puppeteer uploads to Scribd
```
Headless Chrome → Logs in → Uploads → Publishes
```

### Step 8: MongoDB marks it as uploaded
```
status: "uploaded" + scribdUrl saved
```

### Step 9: Repeat forever
```
Next cron tick → Process next document
```

---

## 📝 Configuration

Create `.env` file with:

```env
# Telegram Bot Token (get from @BotFather)
TELEGRAM_BOT_TOKEN=your_token_here

# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/scribd-bot

# Scribd Account Credentials
SCRIBD_EMAIL=your_email@example.com
SCRIBD_PASSWORD=your_password

# Optional Settings
PDF_UPLOAD_PATH=./downloads
CRON_SCHEDULE=*/10 * * * *
MAX_FILE_SIZE_MB=100
```

---

## 🛠️ Installation & Setup

1. **Install Node.js dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

3. **Start MongoDB:**
   ```bash
   # Local MongoDB
   mongod
   
   # Or use MongoDB Atlas (cloud)
   ```

4. **Run the bot:**
   ```bash
   npm start
   ```

---

## 📋 Commands

| Command | Description |
|---------|-------------|
| `/start` | Start the bot |
| `/help` | Show help message |
| `/status` | Check queue status |
| `/cancel` | Cancel your pending uploads |

---

## 🔍 Monitoring

Check logs for:
- `[Bot]` - Telegram bot activities
- `[Scheduler]` - Cron job execution
- `[Scribd]` - Upload process

---

## ⚠️ Important Notes

1. **Scribd Terms of Service** - Automated uploading may violate Scribd's ToS. Use at your own risk.

2. **Rate Limiting** - The 10-minute interval prevents rate limiting issues.

3. **File Storage** - Downloaded PDFs accumulate in `./downloads`. Consider cleanup.

4. **Error Handling** - Failed uploads are marked in MongoDB with error messages.

5. **Security** - Keep your `.env` file private. Never commit it to version control.

---

## 📄 License

MIT License
