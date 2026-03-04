# MongoDB Atlas Troubleshooting Guide

The error `querySrv ECONNREFUSED _mongodb._tcp.scribd.ghfjbat.mongodb.net` means the cluster isn't accessible.

---

## 🔧 Please Check These Settings in MongoDB Atlas:

### 1. Check if Cluster is Active
1. Go to https://cloud.mongodb.com/
2. Log in to your account
3. Look at your cluster - it should show:
   - **Status: Running** (green circle)
   - **Cluster Tier: M0** (Free)

> If it says "Creating" or "Paused", wait a few minutes

---

### 2. Configure Network Access (MOST LIKELY ISSUE)

1. In MongoDB Atlas, click **"Network Access"** in the left sidebar
2. You should see at least one IP address
3. If empty or none, click **"Add IP Address"**
4. Select **"Allow Access from Anywhere"** (0.0.0.0/0)
5. Click **"Confirm"**

> ⚠️ This is required for the bot to connect!

---

### 3. Verify Database User

1. Click **"Database Access"** in the left sidebar
2. Make sure you have a user with:
   - Username: `tituskipkirui008`
   - Password: `h27LpTkTVXkdnZkF`
3. If not, create one with those exact credentials

---

### 4. Get Correct Connection String

1. Click **"Database"** in the left sidebar
2. Click **"Connect"** button on your cluster
3. Select **"Drivers"**
4. Copy the connection string - it should look like:
   ```
   mongodb+srv://tituskipkirui008:<password>@scribd.ghfjbat.mongodb.net/?appName=scribd
   ```
5. Update your `.env` file with this exact string

---

## ✅ After Making Changes:

1. Wait 1-2 minutes for settings to apply
2. Try running again:
   ```bash
   cd scribd-telegram-bot
   npm start
   ```

---

## 📋 Quick Checklist:

| Task | Status |
|------|--------|
| Cluster is Running (not creating/paused) | ⬜ |
| Network Access: 0.0.0.0/0 added | ⬜ |
| Database user exists with correct credentials | ⬜ |
| Connection string is correct in .env | ⬜ |

---

## 💡 If Still Not Working:

Try running this to test connectivity:
```bash
nslookup scribd.ghfjbat.mongodb.net
```

If that fails, the cluster DNS isn't ready yet. Wait 5-10 minutes and try again.

---

Let me know once you've configured these settings and I'll try running the bot again!
