# Production Deployment Checklist

## Before Deployment

### Backend (Render)
- [ ] Database URL is correct (Neon PostgreSQL connection string)
- [ ] PORT environment variable is set to 4000
- [ ] NODE_ENV is set to production
- [ ] FRONTEND_URL matches your Vercel deployment URL
- [ ] CORS settings allow requests from Vercel domain
- [ ] All dependencies are listed in backend/package.json
- [ ] `.env` file is NOT committed to GitHub
- [ ] No hardcoded localhost URLs in code

### Frontend (Vercel)
- [ ] VITE_API_URL_PROD points to your Render backend
- [ ] API calls use `getApiUrl()` utility function
- [ ] Build command is set to `npm run build`
- [ ] Output directory is set to `dist`
- [ ] No hardcoded localhost URLs in code
- [ ] `.env` files are properly configured
- [ ] All dependencies are listed in frontend/package.json

## Deployment Steps

### Step 1: Backend Deployment
1. Push code to GitHub
2. Connect repository to Render
3. Set environment variables:
   - `DATABASE_URL`
   - `NODE_ENV=production`
   - `FRONTEND_URL` (will be your Vercel URL)
4. Deploy and wait for success
5. Note the backend URL (e.g., `https://homa-naturals-backend.onrender.com`)

### Step 2: Frontend Deployment
1. Push code to GitHub  
2. Connect repository to Vercel
3. Set root directory to `frontend/`
4. Set environment variables:
   - `VITE_API_URL_PROD=https://your-render-backend.onrender.com/api`
5. Deploy and wait for success
6. Note the frontend URL (e.g., `https://homa-naturals.vercel.app`)

### Step 3: Update Backend CORS
1. Go back to Render dashboard
2. Update `FRONTEND_URL` with your Vercel URL
3. Redeploy backend

## Post-Deployment Verification

### Test API Connectivity
- [ ] Frontend loads without errors
- [ ] Dashboard loads and displays data
- [ ] Can create a new transaction
- [ ] Can view reports with date filters
- [ ] Settings page saves correctly
- [ ] Can view inventory stock levels
- [ ] Can manage shops

### Check Logs
- [ ] Backend logs show successful server start
- [ ] No CORS errors in browser console
- [ ] No 404 errors for API endpoints
- [ ] Database queries execute successfully

### Monitor Performance
- [ ] Page load times are acceptable
- [ ] API responses are fast
- [ ] No memory leaks in logs
- [ ] Database connections are stable

## Common Issues & Solutions

### CORS Errors
**Problem:** "Access to fetch at 'https://...' from origin 'https://...' has been blocked by CORS policy"
**Solution:**
1. Verify `FRONTEND_URL` in backend environment variables
2. Check URL format: should be `https://your-domain.vercel.app` without trailing slash
3. Redeploy backend after changing env variables
4. Clear browser cache and try again

### API Returns 404
**Problem:** "Cannot GET /api/dashboard"
**Solution:**
1. Verify backend is running on Render
2. Check that `VITE_API_URL_PROD` includes `/api` at the end
3. Verify the backend URL is correct (no typos)
4. Check browser DevTools Network tab for actual request URL

### Database Connection Fails
**Problem:** "connect ECONNREFUSED" or "connection timeout"
**Solution:**
1. Verify `DATABASE_URL` is correct
2. Check Neon database is active and accessible
3. Verify Neon database allows connections
4. Test connection string locally first

### Frontend Builds but Shows Blank Page
**Problem:** Page loads but no content displays
**Solution:**
1. Check browser console for errors
2. Verify API calls are using correct URL
3. Check `VITE_API_URL_PROD` is set in Vercel
4. Ensure backend is responding to API calls

## Rollback Plan

If deployment fails:
1. Check error logs on Render/Vercel dashboard
2. Review recent code changes
3. Test locally first
4. Fix issues and redeploy
5. Or revert to previous working version in GitHub

## Monitoring & Maintenance

### Regular Checks
- [ ] Monitor Render logs for errors
- [ ] Check Vercel analytics for performance
- [ ] Verify database connections are stable
- [ ] Review error rates in logs

### Updates
- [ ] Keep dependencies updated
- [ ] Apply security patches promptly
- [ ] Test updates locally before deploying
- [ ] Maintain database backups

## Support Resources

- **Render Docs:** https://render.com/docs
- **Vercel Docs:** https://vercel.com/docs
- **Neon Docs:** https://neon.tech/docs
- **Express CORS:** https://github.com/expressjs/cors
- **Vite Env Variables:** https://vitejs.dev/guide/env-and-testing.html
