# Deployment Guide

## Frontend Deployment on Vercel

### Prerequisites
- Vercel account (https://vercel.com)
- GitHub repository linked to Vercel

### Step 1: Deploy Frontend
1. Push your code to GitHub
2. Go to https://vercel.com and click "New Project"
3. Select your GitHub repository
4. Configure project settings:
   - Framework: Vite
   - Root Directory: `frontend/`
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Add Environment Variables:
   - `VITE_API_URL_PROD`: Your Render backend URL (e.g., `https://your-app.onrender.com/api`)
6. Click Deploy

### Step 2: Update Backend CORS
After deploying frontend, note your Vercel URL and update the backend:
- Set `FRONTEND_URL` to your Vercel URL in Render

---

## Backend Deployment on Render

### Prerequisites
- Render account (https://render.com)
- GitHub repository linked to Render
- Neon PostgreSQL database URL

### Step 1: Create PostgreSQL Database
1. Go to https://console.neon.tech
2. Create a new PostgreSQL database
3. Copy the connection string

### Step 2: Deploy Backend
1. Go to https://render.com and click "New +"
2. Select "Web Service"
3. Connect your GitHub repository
4. Configure:
   - Name: `homa-naturals-backend`
   - Runtime: Node
   - Root Directory: `backend/`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment Variables:
     - `DATABASE_URL`: Your Neon database connection string
     - `NODE_ENV`: `production`
     - `FRONTEND_URL`: Your Vercel frontend URL (e.g., `https://your-app.vercel.app`)
5. Click Deploy

### Step 3: Update Frontend Environment
After backend is deployed:
1. Go to Vercel project settings
2. Add/update Environment Variables:
   - `VITE_API_URL_PROD`: Your Render backend URL + `/api`
3. Redeploy frontend

---

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@host.neon.tech/dbname?sslmode=require
PORT=4000
NODE_ENV=production
FRONTEND_URL=https://your-vercel-app.vercel.app
```

### Frontend (.env.production)
```
VITE_API_URL_PROD=https://your-render-backend.onrender.com/api
VITE_APP_NAME=HOMA-NATURALS
VITE_APP_VERSION=1.0.0
```

---

## Troubleshooting

### CORS Errors
If you see CORS errors:
1. Check that `FRONTEND_URL` is set correctly in backend
2. Make sure the URL matches your Vercel deployment (including https://)
3. Redeploy backend after changing env variables

### Database Connection Fails
1. Verify `DATABASE_URL` is correct
2. Check that Neon database is active
3. Ensure database allows connections from Render IP

### API Calls Fail
1. Check browser DevTools → Network tab to see actual request URL
2. Verify `VITE_API_URL_PROD` is set in Vercel
3. Confirm backend is running on Render

---

## Local Development

For local development:
- Backend runs on `http://localhost:4000`
- Frontend runs on `http://localhost:5173` or `http://localhost:3000`
- API calls automatically use `VITE_API_URL` from `.env`

```bash
# Terminal 1: Backend
cd backend
npm install
npm start

# Terminal 2: Frontend
cd frontend
npm install
npm run dev
```
