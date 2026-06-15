# MongoDB Atlas Setup Guide for ATHLETICA

This guide will help you connect your ATHLETICA application to MongoDB Atlas, a cloud-hosted MongoDB service.

---

## Step 1: Create a MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Click **Try Free**
3. Create an account or sign in with Google/GitHub
4. Complete the signup process

---

## Step 2: Create a Cluster

1. After logging in, click **Create** to create a new project
2. Name your project (e.g., "ATHLETICA")
3. Click **Create Project**
4. Click **Create a Deployment**
5. Select **M0 Free** (perfect for development)
6. Choose your cloud provider (AWS/Google Cloud/Azure) and region
7. Click **Create Deployment** and wait for setup (~3-5 minutes)

---

## Step 3: Create Database User

1. In the MongoDB Atlas dashboard, go to **Database Access** (left sidebar)
2. Click **Add New Database User**
3. Choose **Password** authentication
4. Set username: `athletica`
5. Set a strong password (copy it!)
6. Click **Add User**

---

## Step 4: Get Your Connection String

1. Go to **Clusters** → Click **Connect** on your cluster
2. Select **Drivers** → **Python** → **PyMongo**
3. You'll see a connection string that looks like:
   ```
   mongodb+srv://athletica:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

---

## Step 5: Configure Your Application

1. Copy the connection string from Step 4
2. **Replace `PASSWORD`** with your database user password
3. Create a `.env` file in the `backend/` directory:

   ```bash
   cp .env.example .env
   ```

4. Edit `.env` and update with your connection string:

   ```
   MONGODB_URL=mongodb+srv://athletica:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   MONGODB_DB_NAME=athletica_db
   SECRET_KEY=super_secret_athletica_key_change_in_production
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=60
   BACKEND_CORS_ORIGINS=["http://localhost:3000"]
   ```

---

## Step 6: Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

---

## Step 7: Run Your Application

```bash
cd backend
python -m uvicorn app.main:app --reload
```

You should see:
```
✓ Connected to MongoDB Atlas
✓ Application started with MongoDB Atlas
```

---

## Step 8: Whitelist Your IP (If Needed)

If you get a connection timeout error:

1. Go to **Network Access** in MongoDB Atlas
2. Click **Add IP Address**
3. Add your IP address or use `0.0.0.0/0` for development (less secure)
4. Click **Confirm**

---

## Troubleshooting

| Error | Solution |
|-------|----------|
| **Connection timeout** | Check your IP is whitelisted in Network Access |
| **Authentication failed** | Verify password is correct in MONGODB_URL |
| **Database not found** | Ensure MONGODB_DB_NAME matches your cluster setup |
| **PyMongo not found** | Run `pip install -r requirements.txt` |

---

## Next Steps

Your application is now connected to MongoDB Atlas! However, you'll need to:

1. **Update your models** - Convert from SQLAlchemy ORM to PyMongo/MongoDB documents
2. **Update your routers** - Refactor database queries to use MongoDB operations
3. **Create MongoDB indexes** - For better query performance

Would you like help with any of these?

---

## Security Notes

- **Never commit `.env` file** - Add it to `.gitignore`
- **Always use strong passwords**
- **In production:** Use environment variables instead of `.env` files
- **Rotate credentials** periodically
