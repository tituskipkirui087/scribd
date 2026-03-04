# MongoDB Atlas Setup Guide (Free Tier)

Follow these steps to set up a free MongoDB Atlas cluster:

---

## Step 1: Create MongoDB Atlas Account

1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Click "Start Free" button
3. Fill in your details:
   - First name
   - Last name  
   - Email address
   - Create a password
4. Click "Create Account"
5. Verify your email

---

## Step 2: Create Free Cluster

1. After login, you'll see the "Create a deployment" page
2. Select **"Free"** (M0) cluster tier
3. Choose your preferred cloud provider:
   - **Google Cloud** (recommended for reliability)
   - **AWS** 
   - **Azure**
4. Select a region closest to you (e.g., `eu-central-1` for Europe or `us-east-1` for US)
5. Click "Create Deployment"

---

## Step 3: Create Database User

1. After cluster is created, you'll be asked to create a database user
2. Enter:
   - **Username**: `scribdbot` (or any username)
   - **Password**: Generate a strong password and save it!
3. Click "Create User"

---

## Step 4: Network Access (Important!)

1. Go to **"Network Access"** in the left sidebar
2. Click **"Add IP Address"**
3. For development, select **"Allow Access from Anywhere" (0.0.0.0/0)**
4. Click "Confirm"

> ⚠️ For production, you'd restrict to your VPS IP only

---

## Step 5: Get Connection String

1. Go to **"Database"** in the left sidebar
2. Click **"Connect"** button on your cluster
3. Select **"Drivers"** option
4. Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

---

## Step 6: Update .env File

1. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```

2. Edit `.env` with your credentials:
   ```env
   # Telegram Bot Token (get from @BotFather on Telegram)
   TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here

   # MongoDB Atlas Connection String (replace <username> and <password>)
   MONGODB_URI=mongodb+srv://your_username:your_password@cluster0.xxxxx.mongodb.net/scribd-bot?retryWrites=true&w=majority

   # Scribd Credentials
   SCRIBD_EMAIL=your_scribd_email@example.com
   SCRIBD_PASSWORD=your_scribd_password
   ```

---

## Step 7: Test Connection

Run the bot:
```bash
npm start
```

You should see:
```
🚀 Starting Scribd Telegram Bot...

✅ MongoDB connected
[Bot] ✅ Bot started successfully
[Scheduler] ✅ Scheduler started

✨ All services started successfully!
```

---

## 📝 Summary

| Item | Where to Get |
|------|--------------|
| Telegram Bot Token | @BotFather on Telegram |
| MongoDB Username | MongoDB Atlas Dashboard |
| MongoDB Password | You created this |
| MongoDB URI | MongoDB Atlas → Connect → Drivers |
| Scribd Email | Your Scribd account |
| Scribd Password | Your Scribd account |

---

## ⚠️ Important Notes

1. **Backup your MongoDB password** - If you lose it, you can't recover
2. **Keep .env private** - Never commit it to version control
3. **Free tier limits** - 512MB storage, suitable for document metadata
4. **Network Access** - 0.0.0.0/0 allows access from anywhere (OK for dev)

---

## 🚀 Next Steps

1. Create your MongoDB Atlas account
2. Set up the free cluster
3. Get your connection string
4. Update the `.env` file
5. Run `npm start`
6. Message @BotFather on Telegram to get your bot token
7. Send a PDF to your bot!
