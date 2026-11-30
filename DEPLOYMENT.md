# RoadGuardian Deployment Guide

This document describes how to deploy the RoadGuardian backend and mobile app to production.

## Prerequisites

- MongoDB Atlas account (or other MongoDB hosting)
- Expo account with EAS access
- GitHub repository for CI/CD (optional)

## Backend Deployment

### 1. MongoDB Atlas Setup

1. Create a MongoDB Atlas account at https://cloud.mongodb.com
2. Create a new cluster (M0 free tier is sufficient for testing)
3. Create a database user with read/write permissions
4. Whitelist IP addresses (0.0.0.0/0 for all, or specific IPs for production)
4. Get the connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/roadguardian?retryWrites=true&w=majority
   ```

### 2. Backend Deployment (Railway - Recommended)

1. Install Railway CLI:
   ```bash
   npm install -g @railway/cli
   ```

2. Login to Railway:
   ```bash
   railway login
   ```

3. Initialize project:
   ```bash
   cd backend
   railway init
   ```

3. Add MongoDB plugin (optional, Railway has MongoDB addon):
   ```bash
   railway add mongodb
   ```

4. Set environment variables in Railway dashboard:
   - `MONGODB_URI` - Your MongoDB Atlas connection string
   - `JWT_SECRET` - Generate with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `NODE_ENV=production`
   - `CORS_ORIGIN` - Your frontend domain (e.g., https://your-app.expo.app)

4. Deploy:
   ```bash
   railway up
   ```

### 3. Alternative: Render.com

1. Connect GitHub repository to Render
2. Create Web Service:
   - Build command: `npm install`
   - Start command: `npm start`
2. Add environment variables in Render dashboard

### 4. Verify Backend Deployment

```bash
curl https://your-backend-url/api/health
# Should return: {"status":"UP","timestamp":"...","environment":"production"}
```

## Mobile App Deployment

### 1. Configure EAS Environment Variables

In Expo Dashboard (https://expo.dev/accounts/[username]/projects/roadguardian/settings/environment-variables):

**Preview Environment:**
- `EXPO_PUBLIC_API_URL` = `https://your-preview-backend-url/api`

**Production Environment:**
- `EXPO_PUBLIC_API_URL` = `https://your-production-backend-url/api`

### 2. Build Preview APK

```bash
cd RoadGuardian
eas build --profile preview --platform android
```

### 3. Build Production App Bundle

```bash
eas build --profile production --platform android
```

### 4. Submit to Play Store

```bash
eas submit --platform android
```

## Database Setup for Production

### 1. Run Database Migration/Seed (if needed)

```bash
cd backend
npm run db:reset
```

This will:
- Clear all collections
- Create test user (test@roadguardian.com / Test@1234)
- Create sample potholes, rides, and notifications

**Important**: Only run `db:reset` in development/staging. In production, use proper migrations.

### 2. Create Indexes

The application uses geospatial indexes for pothole queries. These are created automatically by Mongoose on first connection.

## Environment Variables Summary

### Backend (.env)

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No (default: 5000) | Server port |
| `NODE_ENV` | Yes | `development` or `production` |
| `MONGODB_URI` | **YES** | MongoDB connection string |
| `JWT_SECRET` | **YES** | 32+ char random string |
| `JWT_EXPIRES_IN` | No (default: 7d) | Token expiry |
| `CORS_ORIGIN` | No | Frontend URL for CORS |

### Mobile App (.env.local)

| Variable | Required | Description |
|----------|----------|-------------|
| `EXPO_PUBLIC_API_URL` | **YES** | Backend API URL with `/api` suffix |

## Testing Checklist

### Backend
- [ ] Health check: `GET /api/health` returns 200
- [ ] MongoDB connection successful
- [ ] User registration works
- [ ] Duplicate registration returns 400
- [ ] Login with valid credentials works
- [ ] Login with invalid credentials returns 401
- [ ] JWT token generation works
- [ ] Protected routes require valid token

### Mobile App
- [ ] App builds successfully (`expo start` works)
- [ ] Login screen loads
- [ ] Registration screen works
- [ ] Login with valid credentials works
- [ ] Registration creates account
- [ ] Invalid credentials show proper error
- [ ] Token persists after app restart
- [ ] Map loads correctly
- [ ] Pothole reporting works

## Production Checklist

- [ ] MongoDB Atlas cluster created and accessible
- [ ] Backend deployed with production environment variables
- [ ] JWT_SECRET is strong (32+ chars)
- [ ] CORS_ORIGIN set to production frontend domain
- [ ] MongoDB Atlas IP whitelist includes backend host
- [ ] Mobile app EXPO_PUBLIC_API_URL set in EAS environments
- [ ] Preview build tested on device
- [ ] Production build tested on device
- [ ] Health check endpoint accessible publicly
- [ ] Login/signup works on deployed app
- [ ] Database has proper indexes
- [ ] Backups configured (MongoDB Atlas has automatic backups on paid tiers)

## Rollback Plan

If deployment fails:
1. Revert backend to previous version in hosting provider
2. Revert mobile app to previous build in EAS
3. Check logs for specific error messages
4. Verify MongoDB connection string and credentials

## Monitoring

- Set up uptime monitoring for `/api/health` endpoint
- Configure MongoDB Atlas alerts for connection issues
- Set up error tracking (Sentry recommended)
- Monitor API response times

## Support

For deployment issues:
1. Check hosting provider logs
2. Check MongoDB Atlas logs
3. Check Expo build logs
4. Verify environment variables are set correctly