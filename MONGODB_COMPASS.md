# How to Connect MongoDB Compass

Follow these steps to connect MongoDB Compass to your Atlas cluster:

---

## Step 1: Open MongoDB Compass

Launch MongoDB Compass on your computer.

---

## Step 2: Get Connection String

In MongoDB Atlas:
1. Go to **Database** → Click **"Connect"**
2. Select **"Compass"**
3. Copy the connection string

It should look like:
```
mongodb+srv://<username>:<password>@scribd.ghfjbat.mongodb.net/test
```

---

## Step 3: Paste in Compass

1. In MongoDB Compass, paste the connection string in the URI field
2. Replace `<password>` with your actual password: `KUw0ZyxdSarUDzhL`
3. Click **Connect**

---

## Alternative: Manual Connection

If the above doesn't work, try:

1. Open MongoDB Compass
2. Choose "Fill in connection fields individually"
3. Enter:

| Field | Value |
|-------|-------|
| Hostname | `ac-gbsxtmb-shard-00-00.ghfjbat.mongodb.net` |
| Port | `27017` |
| Username | `tituskipkirui008` |
| Password | `KUw0ZyxdSarUDzhL` |
| Authentication | `Scram-SHA-1` |
| Auth DB | `admin` |
| Replica Set | `atlas-ac-gbsxtmb-shard-0` |

5. Click **Connect**

---

## If It Works

If MongoDB Compass connects successfully, it means:
- Your IP is whitelisted ✅
- Your credentials are correct ✅
- The cluster is accessible ✅

Then the issue is with our Node.js code.

---

## If It Doesn't Work

If Compass also fails, the issue is definitely with MongoDB Atlas settings (IP whitelist or cluster status).

Let me know what happens when you try!
