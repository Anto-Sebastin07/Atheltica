# Step-by-Step MongoDB Atlas Setup Guide

Follow these steps exactly in order. The process takes about 10-15 minutes.

---

## STEP 1: Create a MongoDB Atlas Account (2 minutes)

### 1a. Go to MongoDB Atlas
- Open your browser and go to: **https://www.mongodb.com/cloud/atlas**

### 1b. Click "Try Free"
- Look for the **"Try Free"** button on the page
- Click it

### 1c. Sign Up
You can sign up using:
- **Email address** (recommended for beginners)
- **Google account**
- **GitHub account**

**Choose one and proceed**. Create a strong password if using email.

### 1d. Verify Email (if using email signup)
- Check your email
- Click the verification link
- You'll be redirected to MongoDB Atlas

---

## STEP 2: Create a Project (2 minutes)

### 2a. Complete the Welcome Survey
- MongoDB may ask you a few questions about your use case
- Just answer and click **Continue**

### 2b. Create Project
- You should see a page asking to create a project
- In the **Project Name** field, type: `ATHLETICA`
- Click **Create Project**

### 2c. Wait for Project Creation
- This takes about 30 seconds
- You'll see a loading screen, then move to the next step

---

## STEP 3: Create a Deployment (Cluster) (3-5 minutes)

### 3a. Create Deployment Button
- Click the **"Create"** button or **"Create a Deployment"**

### 3b. Select Cluster Type
- You should see three options:
  - **M0 Free** ← SELECT THIS ONE
  - M2 (Shared)
  - Dedicated
- Click **M0 Free**

### 3c. Choose Cloud Provider & Region
You'll see a form with these options:

**Cloud Provider:**
- AWS ← (recommended)
- Google Cloud
- Azure

**Region:** (choose the closest to you)
- For US: `N. Virginia (us-east-1)`
- For EU: `Ireland (eu-west-1)`
- For Asia: `Singapore (ap-southeast-1)`

**Cluster Name:** Keep as default `Cluster0`

### 3d. Click "Create Deployment"
- You'll see: "Deployment coming online..."
- **Wait 3-5 minutes** for it to complete
- Don't refresh the page

### 3e. Success!
- You'll see a checkmark when complete
- The page will show **"Cluster0"** as active

---

## STEP 4: Create a Database User (2 minutes)

### 4a. Create Database User Dialog
After cluster creation, a dialog will ask: **"How would you like to authenticate your connection?"**

### 4b. Choose Password Authentication
- Select: **"Password"**

### 4c. Enter Credentials
You'll see two fields:

**Username:** Type `athletica`

**Password:** 
- Click **"Generate Secure Password"** button (easier)
- OR create your own strong password
- **COPY THIS PASSWORD** - you'll need it later!
- Save it somewhere safe (notepad, password manager)

### 4d. Click "Create Database User"
- Wait for confirmation
- Button should become disabled/greyed out when done

### 4e. Select Network Access
- Dialog will ask about IP Whitelist
- Click **"Add My Current IP Address"** 
- This allows your computer to connect to MongoDB

The dialog will show your IP address (like `203.0.113.45`)

### 4f. Finish
- Click **"Go to Database"** 
- You're now in the MongoDB Atlas dashboard

---

## STEP 5: Get Your Connection String (2 minutes)

### 5a. Find Your Cluster
- On the left sidebar, click **"Clusters"**
- You should see **"Cluster0"** listed

### 5b. Click Connect
- Next to your cluster name, click the **"Connect"** button

### 5c. Select Connection Method
A dialog will appear with three options:
- Drivers
- Connect with Compass
- Connect with MongoDB Shell

- Select **"Drivers"** ← THIS ONE

### 5d. Select Driver
- You'll see: "Select your driver"
- Choose: **"Python"**

### 5e. Select PyMongo Version
- It should show: **"PyMongo"** and a version
- Click on it or just copy from the next step

### 5f. Copy Your Connection String
You'll see a code block with:
```
mongodb+srv://athletica:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

**IMPORTANT:**
- The `<password>` part is a placeholder
- **You must replace it with your actual password** from Step 4c
- **Do NOT include the angle brackets `< >`**

### Example:
**Before:** `mongodb+srv://athletica:<password>@cluster0.abc123.mongodb.net/?retryWrites=true&w=majority`

**After:** `mongodb+srv://athletica:MySecurePass123@cluster0.abc123.mongodb.net/?retryWrites=true&w=majority`

---

## STEP 6: Create .env File in Your Backend Folder (2 minutes)

### 6a. Open Terminal/PowerShell
- Press **Windows Key + R**
- Type: `powershell`
- Press **Enter**

### 6b. Navigate to Backend Folder
```powershell
cd "C:\Users\Anto Sebastin\OneDrive\Desktop\ATHLETICA\athletica\backend"
```

Press **Enter**

### 6c. Create .env File
```powershell
Copy-Item .env.example .env
```

Press **Enter**

This creates a new `.env` file with template settings.

### 6d. Open .env in VS Code
```powershell
code .env
```

Press **Enter**

This opens the `.env` file in VS Code.

---

## STEP 7: Update .env File with MongoDB Credentials (1 minute)

### 7a. You Should See This:
```
# MongoDB Atlas Configuration
MONGODB_URL=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=athletica_db

# JWT Configuration
SECRET_KEY=super_secret_athletica_key_change_in_production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60

# CORS Configuration
BACKEND_CORS_ORIGINS=["http://localhost:3000"]
```

### 7b. Replace MONGODB_URL
- Replace the entire line after `MONGODB_URL=` with your connection string from Step 5f
- **Make sure to replace `<password>` with your actual password**

### 7c. Final Result Should Look Like:
```
MONGODB_URL=mongodb+srv://athletica:MySecurePass123@cluster0.abc123.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=athletica_db
SECRET_KEY=super_secret_athletica_key_change_in_production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
BACKEND_CORS_ORIGINS=["http://localhost:3000"]
```

### 7d. Save the File
- Press **Ctrl + S**

---

## STEP 8: Install Python Dependencies (3-5 minutes)

### 8a. Open Terminal in Backend Folder
```powershell
cd "C:\Users\Anto Sebastin\OneDrive\Desktop\ATHLETICA\athletica\backend"
```

Press **Enter**

### 8b. Install Requirements
```powershell
pip install -r requirements.txt
```

Press **Enter**

**Wait for installation to complete.** You'll see:
```
Successfully installed pymongo-4.6.1 fastapi-0.111.0 ...
```

---

## STEP 9: Test the Connection (2 minutes)

### 9a. Start the Application
```powershell
cd "C:\Users\Anto Sebastin\OneDrive\Desktop\ATHLETICA\athletica\backend"
python -m uvicorn app.main:app --reload
```

Press **Enter**

### 9b. Look for Success Message
You should see:
```
✓ Connected to MongoDB Atlas
✓ Application started with MongoDB Atlas
INFO:     Uvicorn running on http://127.0.0.1:8000
```

### 9c. Open API in Browser
- Open your browser
- Go to: **http://localhost:8000/health**
- You should see:
```json
{"status": "healthy"}
```

### 9d. Check Swagger Docs
- Go to: **http://localhost:8000/docs**
- You should see the API documentation

**SUCCESS! Your MongoDB Atlas is now connected! 🎉**

---

## Troubleshooting

### Error: "Authentication failed"
**Solution:**
1. Check your password is correct in the MONGODB_URL
2. Make sure you replaced `<password>` with your actual database password
3. Password should **NOT** include angle brackets

### Error: "connection timeout" or "connection refused"
**Solution:**
1. Go to MongoDB Atlas → Network Access
2. Make sure your IP is whitelisted
3. If you used "Add My Current IP", try adding `0.0.0.0/0` for now (development only!)

### Error: "PyMongo not found"
**Solution:**
Run: `pip install -r requirements.txt`

### Error: "Cannot find .env file"
**Solution:**
1. Make sure you're in the `backend/` directory
2. Run: `Copy-Item .env.example .env`
3. Then edit the `.env` file

---

## What's Next?

Your application is now connected to MongoDB Atlas! However, the code still expects SQLAlchemy (old database system). 

You have two options:

### Option A: Have me migrate everything to MongoDB (Recommended)
All your models, routers, and database queries will be updated to work with MongoDB.

### Option B: Continue with current setup and fix issues as they arise
The app will likely have errors since the code expects SQLAlchemy operations.

**Would you like me to migrate your code to work with MongoDB?**

---

## Quick Reference

| Item | Value |
|------|-------|
| **Database Username** | `athletica` |
| **Database Name** | `athletica_db` |
| **Cluster Name** | `Cluster0` |
| **Backend Port** | `8000` |
| **Health Check URL** | `http://localhost:8000/health` |
| **Swagger Documentation** | `http://localhost:8000/docs` |
