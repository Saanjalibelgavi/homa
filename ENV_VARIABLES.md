# Environment Variables Reference

## Overview

This application requires environment variables for both frontend (Vercel) and backend (Render) to work correctly in production.

---

## Frontend (Vercel)

### Development Environment
**File:** `frontend/.env.local` (create locally, don't commit)
```
VITE_API_URL=http://localhost:4000/api
VITE_APP_NAME=HOMA-NATURALS
VITE_APP_VERSION=1.0.0
```

### Production Environment
**Location:** Vercel Project Settings → Environment Variables
```
VITE_API_URL_PROD=https://your-render-backend.onrender.com/api
VITE_APP_NAME=HOMA-NATURALS
VITE_APP_VERSION=1.0.0
```

### What Each Variable Does
- `VITE_API_URL`: API endpoint for local development (default: localhost:4000)
- `VITE_API_URL_PROD`: API endpoint for production deployment (Render backend)
- `VITE_APP_NAME`: Application name displayed in UI
- `VITE_APP_VERSION`: Version number for tracking releases

### How to Set on Vercel
1. Go to Vercel Dashboard → Select Your Project
2. Click "Settings" → "Environment Variables"
3. For each variable:
   - Enter Variable Name (e.g., `VITE_API_URL_PROD`)
   - Enter Value (e.g., `https://homa-backend.onrender.com/api`)
   - Select Environment: "Production"
   - Click "Save"
4. Click "Redeploy" to apply changes

---

## Backend (Render)

### Development Environment
**File:** `backend/.env` (create locally, don't commit)
```
DATABASE_URL=postgresql://user:password@host.neon.tech/dbname?sslmode=require
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Production Environment
**Location:** Render Dashboard → Service Settings → Environment
```
DATABASE_URL=postgresql://user:password@host.neon.tech/dbname?sslmode=require
PORT=4000
NODE_ENV=production
FRONTEND_URL=https://your-vercel-app.vercel.app
```

### What Each Variable Does
- `DATABASE_URL`: PostgreSQL connection string (from Neon)
- `PORT`: Port number the server listens on (default: 4000)
- `NODE_ENV`: Environment mode (development/production)
- `FRONTEND_URL`: URL of your Vercel frontend (for CORS configuration)

### How to Set on Render
1. Go to Render Dashboard → Select Your Service
2. Click "Environment" tab
3. Enter variables in the form:
   - Variable: DATABASE_URL
   - Value: Your Neon PostgreSQL URL
   - Click "Add Variable"
4. Repeat for other variables
5. Click "Deploy" to apply changes

---

## Getting Required Values

### DATABASE_URL (from Neon)
1. Go to https://console.neon.tech
2. Create or select your database
3. Click "Connection Details"
4. Copy the PostgreSQL connection string
5. Format: `postgresql://user:password@host/dbname?sslmode=require`

### FRONTEND_URL (from Vercel)
1. Go to Vercel Dashboard
2. Select your frontend project
3. Copy the production URL (e.g., `https://my-app.vercel.app`)
4. Use this URL in backend FRONTEND_URL variable

### Backend API URL (from Render)
1. Go to Render Dashboard
2. Select your backend service
3. Copy the service URL (e.g., `https://homa-backend.onrender.com`)
4. Add `/api` when using in frontend: `https://homa-backend.onrender.com/api`

---

## Important Security Notes

⚠️ **DO NOT:**
- Commit `.env` files to GitHub
- Share `DATABASE_URL` or other sensitive values
- Use development database in production
- Commit sensitive environment variables

✅ **DO:**
- Use `.env.example` files to document required variables
- Store secrets in platform environment variable settings (Vercel, Render)
- Use separate databases for development and production
- Rotate credentials regularly

---

## Troubleshooting Environment Variables

### Frontend Can't Connect to Backend
**Issue:** `CORS error` or `Failed to fetch`
**Solution:**
1. Verify `VITE_API_URL_PROD` is set in Vercel
2. Check backend `FRONTEND_URL` matches your Vercel domain exactly
3. Ensure URLs include protocol (`https://`)
4. Redeploy backend after changing variables

### Backend Rejects Requests
**Issue:** `403 Forbidden` or `CORS blocked`
**Solution:**
1. Confirm `FRONTEND_URL` in backend matches frontend URL
2. Check format: should be `https://your-domain.vercel.app` (no trailing slash)
3. Verify both URLs are publicly accessible
4. Wait a few minutes for Render to apply environment changes

### Database Won't Connect
**Issue:** `connection refused` or `timeout`
**Solution:**
1. Verify `DATABASE_URL` is correct
2. Test connection string locally in `psql`
3. Ensure Neon database is active
4. Check database allows connections from Render IP

### API URL Fallback Issues
**Issue:** Frontend still tries localhost in production
**Solution:**
1. Check `VITE_API_URL_PROD` is set correctly
2. Verify it's deployed to "Production" environment
3. Look at `frontend/src/config/api.js` logic:
   - Dev: Uses `VITE_API_URL`
   - Prod: Uses `VITE_API_URL_PROD`
4. Clear browser cache after deployment

---

## Configuration Files

### .env Files (Git Ignored)
These are created locally and never committed:
- `backend/.env` - Backend local development
- `frontend/.env.local` - Frontend local development

### .env.example Files (Documented)
These show what variables are needed:
- `backend/.env.example` - Backend template
- `frontend/.env.example` - Frontend template
- `frontend/.env.production` - Frontend production template

### Configuration in Code
- `frontend/src/config/api.js` - Reads and applies environment variables
- `backend/src/server.js` - Reads PORT from environment
- `backend/src/app.js` - Reads FRONTEND_URL for CORS

---

## Quick Start Checklist

- [ ] Create `backend/.env` with DATABASE_URL
- [ ] Create `frontend/.env.local` with VITE_API_URL
- [ ] Test locally with `npm start` (backend) and `npm run dev` (frontend)
- [ ] Deploy backend to Render, note the URL
- [ ] Deploy frontend to Vercel
- [ ] Add `VITE_API_URL_PROD` to Vercel environment
- [ ] Add `FRONTEND_URL` to Render environment
- [ ] Redeploy both services
- [ ] Test API connectivity in production
- [ ] Monitor logs for errors
