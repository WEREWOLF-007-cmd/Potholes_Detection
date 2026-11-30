# RoadGuardian - Complete Local Setup Guide

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Project Structure](#project-structure)
3. [Backend Setup](#backend-setup)
4. [Mobile App Setup (Expo/React Native)](#mobile-app-setup-exporreact-native)
5. [Running All Services](#running-all-services)
6. [Environment Variables](#environment-variables)
7. [API Endpoints](#api-endpoints)
8. [Troubleshooting](#troubleshooting)
9. [Production Deployment Notes](#production-deployment-notes)

---

## 🔧 Prerequisites

### Required Software

| Tool               | Version   | Purpose                              |
| ------------------ | --------- | ------------------------------------ |
| **Node.js**        | ≥ 18.17.0 | JavaScript runtime                   |
| **npm**            | ≥ 9.6.0   | Package manager (comes with Node)    |
| **MongoDB**        | ≥ 6.0     | Database (local or Atlas)            |
| **Git**            | ≥ 2.40    | Version control                      |
| **Expo CLI**       | Latest    | Mobile app development               |
| **Android Studio** | Latest    | Android emulator (optional)          |
| **Xcode**          | Latest    | iOS simulator (macOS only, optional) |

### Verify Installation

```bash
node --version    # Should be v18.17.0+
npm --version     # Should be 9.6.0+
mongo --version   # Should be 6.0+
```

---

## 📁 Project Structure

```
Potholes_Detection/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Auth, validation
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # API routes
│   │   ├── validators/      # Joi validation schemas
│   │   └── server.js        # Entry point
│   ├── package.json
│   └── .env.example
│
├── RoadGuardian/            # Mobile App (Expo + React Native)
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── constants/       # Theme, API config
│   │   ├── context/         # React Context (Auth)
│   │   ├── hooks/           # Custom hooks
│   │   ├── navigation/      # React Navigation setup
│   │   ├── screens/         # App screens
│   │   ├── services/        # API, storage services
│   │   ├── types/           # TypeScript interfaces
│   │   └── utils/           # Utilities (pothole detector)
│   ├── app.json             # Expo config
│   ├── package.json
│   └── .env.example
│
└── SETUP.md                 # This file
```

---

## 🚀 Backend Setup

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

```bash
# Copy example file
cp .env.example .env

# Edit .env with your values
# REQUIRED: Generate a strong JWT_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Required `.env` variables:**

```env
# Server
PORT=5000
NODE_ENV=development

# Database (use your MongoDB connection string)
MONGODB_URI=mongodb://localhost:27017/roadguardian
# MONGODB_URI=mongodb+srv://patelparin703_db_user:ceh8mV0pANUW4Mez@roadguardian.iz3ewjh.mongodb.net/
# MONGODB_URI=mongodb+srv://patelparin703_db_user:ceh8mV0pANUW4Mez@roadguardian.iz3ewjh.mongodb.net/RoadGuardian?retryWrites=true&w=majority

# JWT - CRITICAL: Must be set!
JWT_SECRET=your-32-char-random-string-here
JWT_EXPIRES_IN=7d

# CORS - Set to your frontend URLs in production
CORS_ORIGIN=http://localhost:3000
```

### 4. Start MongoDB

**Local MongoDB:**

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Linux (systemd)
sudo systemctl start mongod

# Windows
net start MongoDB
```

**Or use MongoDB Atlas (Cloud):**

- Create free cluster at https://cloud.mongodb.com
- Get connection string
- Update `MONGODB_URI` in `.env`

### 5. Run Backend

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start

# Reset database (clears all data, creates test user + sample data)
npm run db:reset
```

**Expected output:**

```
Server is running on port 5000
Environment: development
Successfully connected to MongoDB.
```

### 6. Verify Backend

```bash
# Health check
curl http://localhost:5000/api/health

# Expected response:
# {"status":"UP","timestamp":"...","environment":"development"}

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@roadguardian.com","password":"Test@1234"}'
```

### 📋 Default Test Credentials (after `npm run db:reset`)

| Field        | Value                   |
| ------------ | ----------------------- |
| **Email**    | `test@roadguardian.com` |
| **Password** | `Test@1234`             |
| **User ID**  | Auto-generated          |

This creates:

- 1 test user
- 3 sample potholes (high, medium, low severity)
- 1 sample ride
- 2 sample notifications

---

## 📱 Mobile App Setup (Expo/React Native)

### 1. Navigate to Mobile App Directory

```bash
cd RoadGuardian
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

```bash
# Copy example file
cp .env.example .env.local
```

**Edit `.env.local`:**

```env
# Development (Android Emulator)
EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api

# Development (iOS Simulator) - use localhost
# EXPO_PUBLIC_API_URL=http://localhost:5000/api

# Production - MUST use HTTPS!
# EXPO_PUBLIC_API_URL=https://your-api-domain.com/api
```

### 4. Configure app.json (Optional - for Google Maps on Android)

For production Android builds with Google Maps, add to `app.json`:

```json
{
  "expo": {
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "YOUR_GOOGLE_MAPS_API_KEY"
        }
      }
    }
  }
}
```

**Note:** Not required for development - app uses default map provider.

### 5. Run Mobile App

```bash
# Start Expo dev server
npm start

# Or run directly on platform
npm run android   # Android emulator
npm run ios       # iOS simulator (macOS only)
npm run web       # Web browser
```

### 6. Access the App

- **Expo Go App**: Scan QR code from terminal with Expo Go on your phone
- **Emulator**: Press `a` for Android, `i` for iOS in terminal
- **Web**: Opens at http://localhost:8081

---

## 🏃 Running All Services Simultaneously

### Option 1: Multiple Terminals (Recommended)

```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Mobile App
cd RoadGuardian && npm start
```

### Option 2: Using Concurrently (Single Terminal)

```bash
# Install concurrently globally
npm install -g concurrently

# From root directory
concurrently \
  "cd backend && npm run dev" \
  "cd RoadGuardian && npm start"
```

---

## 🔐 Environment Variables Reference

### Backend (`backend/.env`)

| Variable         | Required | Default                                | Description                         |
| ---------------- | -------- | -------------------------------------- | ----------------------------------- |
| `PORT`           | No       | 5000                                   | Server port                         |
| `NODE_ENV`       | No       | development                            | Environment mode                    |
| `MONGODB_URI`    | Yes      | mongodb://localhost:27017/roadguardian | MongoDB connection string           |
| `JWT_SECRET`     | **YES**  | -                                      | **Must be 32+ chars random string** |
| `JWT_EXPIRES_IN` | No       | 7d                                     | Token expiry                        |
| `CORS_ORIGIN`    | No       | http://localhost:3000                  | Allowed frontend origin             |

### Mobile App (`RoadGuardian/.env.local`)

| Variable              | Required | Description                                         |
| --------------------- | -------- | --------------------------------------------------- |
| `EXPO_PUBLIC_API_URL` | **YES**  | Backend API URL (use 10.0.2.2 for Android emulator) |

---

## 🔌 API Endpoints

### Authentication

| Method | Endpoint                    | Auth | Description              |
| ------ | --------------------------- | ---- | ------------------------ |
| POST   | `/api/auth/register`        | No   | Register new user        |
| POST   | `/api/auth/login`           | No   | Login user               |
| GET    | `/api/auth/profile`         | Yes  | Get current user profile |
| PUT    | `/api/auth/change-password` | Yes  | Change password          |

### Potholes

| Method | Endpoint                   | Auth | Description                            |
| ------ | -------------------------- | ---- | -------------------------------------- |
| GET    | `/api/potholes/nearby`     | No   | Get nearby potholes (lat, lng, radius) |
| GET    | `/api/potholes`            | No   | Get all verified potholes              |
| POST   | `/api/potholes`            | Yes  | Create pothole report                  |
| PUT    | `/api/potholes/verify/:id` | Yes  | Verify pothole (increment count)       |

### Rides

| Method | Endpoint         | Auth | Description      |
| ------ | ---------------- | ---- | ---------------- |
| POST   | `/api/rides`     | Yes  | Save ride        |
| GET    | `/api/rides`     | Yes  | Get user's rides |
| GET    | `/api/rides/:id` | Yes  | Get ride by ID   |

### Notifications

| Method | Endpoint                      | Auth | Description               |
| ------ | ----------------------------- | ---- | ------------------------- |
| GET    | `/api/notifications`          | Yes  | Get user notifications    |
| PUT    | `/api/notifications/:id/read` | Yes  | Mark notification as read |
| PUT    | `/api/notifications/read-all` | Yes  | Mark all as read          |

---

## 🐛 Troubleshooting

### Backend Issues

**MongoDB Connection Failed**

```bash
# Check MongoDB is running
mongo --eval "db.runCommand({ping: 1})"

# Check connection string in .env
cat backend/.env | grep MONGODB_URI
```

**JWT_SECRET Error**

```bash
# Generate new secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Copy output to backend/.env JWT_SECRET
```

**CORS Errors**

- Ensure `CORS_ORIGIN` in backend `.env` matches your frontend URL
- For mobile app development, use `http://localhost:5000/api` directly

**Port Already in Use**

```bash
# Find process on port 5000
lsof -i :5000
# Kill it
kill -9 <PID>
```

### Mobile App Issues

**Metro Bundler Cache Issues**

```bash
cd RoadGuardian
npx expo start --clear
```

**Android Emulator Network**

- Use `10.0.2.2` instead of `localhost` for backend API
- This is Android's alias for host machine

**iOS Simulator Network**

- Use `localhost` for backend API

**Google Maps "API Required" on Android**

- Development: Works without API key (uses fallback)
- Production: Add `googleMaps.apiKey` to `app.json`

**Location Permission Denied**

- Check app permissions in device settings
- Ensure `expo-location` permissions in `app.json`

---

## 🚀 Production Deployment Notes (100% Free Forever - No Billing)

### Backend Hosting (Free Forever)

| Platform         | Free Tier        | Limits                                     | Setup                         |
| ---------------- | ---------------- | ------------------------------------------ | ----------------------------- |
| **Railway**      | $5 credit/mo     | 500h runtime, 1GB RAM                      | `railway login && railway up` |
| **Render**       | Free Web Service | 750h/mo, spins down after 15min inactivity | Connect GitHub repo           |
| **Fly.io**       | Free allowance   | 3 shared-CPU VMs, 256MB RAM                | `fly launch`                  |
| **Oracle Cloud** | Always Free      | 4 ARM Ampere CPUs, 24GB RAM                | Manual setup                  |

**Recommended: Railway** - Easiest for Node.js, includes MongoDB addon.

### Database (Free Forever)

| Option                            | Cost         | Limits                       |
| --------------------------------- | ------------ | ---------------------------- |
| **MongoDB Atlas M0**              | Free forever | 512MB, shared RAM, no backup |
| **Self-hosted on Railway/Render** | Free         | Limited by host RAM          |
| **Self-hosted on Oracle Cloud**   | Free         | Unlimited (your VM)          |

### Mobile App Distribution (Free Forever)

| Method                              | Cost      | Notes                           |
| ----------------------------------- | --------- | ------------------------------- |
| **Expo Application Services (EAS)** | Free tier | 30 builds/mo, unlimited preview |
| **Local builds**                    | Free      | `eas build --local` - unlimited |
| **Expo Go (dev)**                   | Free      | Share via QR code               |

### Mobile Maps (100% Free Forever - No API Keys)

The app uses **OpenStreetMap/CARTO tile overlay** by default:

- **No Google Maps API key needed**
- **No billing account needed**
- **Unlimited tile loads**
- **Works on iOS (Apple Maps base) + Android (Google Maps base dev / any base prod)**

For 100% native free maps (no Google Maps SDK at all):

- Eject to bare workflow: `npx expo prebuild`
- Use `react-native-maplibre-gl` + OpenStreetMap tiles
- Requires more setup but completely removes Google dependency

---

## 📱 Map Providers - 100% Free Forever (No API Keys, No Billing, No Limits)

| Platform                  | Map Provider             | Cost             | API Key | Limits    |
| ------------------------- | ------------------------ | ---------------- | ------- | --------- |
| **Mobile (iOS)**          | Apple Maps + OSM Overlay | **Free forever** | No      | Unlimited |
| **Mobile (Android)**      | OSM/CARTO Tile Overlay   | **Free forever** | No      | Unlimited |
| **Mobile (All - Native)** | MapLibre GL + OSM        | **Free forever** | No      | Unlimited |

### 🎯 **Current Implementation: Tile Overlay (Works Now, Zero Config)**

The mobile app uses **OpenStreetMap/CARTO tiles as an overlay** on the default map provider:

```typescript
// MapScreen.tsx - Already enabled by default!
<TileOverlay
  urlTemplate="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
  maximumZ={19}
  tileSize={256}
  attribution="© OpenStreetMap contributors, © CARTO"
  zIndex={-1} // Behind markers
/>
```

**Why this works everywhere:**

- **iOS:** Apple Maps base layer + OSM overlay = Free
- **Android Dev:** Google Maps base (no key) + OSM overlay = Free
- **Android Prod:** Any base + OSM overlay = Free (no Google API key needed)

**Attribution** (required by OSM license) is automatically shown at bottom of map.

### 🚀 **For 100% Native Free Maps (No Google SDK at All)**

If you want to completely remove Google Maps SDK from Android:

1. **Eject from Expo:** `npx expo prebuild` (creates android/ios folders)
2. **Install MapLibre:** `npm install react-native-maplibre-gl`
3. **Configure native maps** with OSM tiles
4. **Build locally:** `eas build --local` (free, unlimited)

This gives you a completely Google-free binary but requires bare workflow maintenance.

---

## ✅ Quick Verification Checklist

After setup, verify:

- [ ] Backend health check: `curl http://localhost:5000/api/health`
- [ ] Backend connects to MongoDB (check logs)
- [ ] Mobile app loads and shows map
- [ ] Mobile app can register/login user
- [ ] Mobile app can report pothole

---

## 📦 Deployment Guide

For production deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md).

---

## 📞 Support

If you encounter issues:

1. Check this guide's Troubleshooting section
2. Check console logs (backend terminal, Metro bundler, browser DevTools)
3. Verify all `.env` files are correctly configured
4. Ensure all three services are running simultaneously

---

**Last Updated:** 2026  
**Version:** 1.0.0

## Expo Production Login and Signup Configuration

The API URL is compiled into the Expo app when it is built. In the Expo dashboard, open this project's **Project settings → Environment variables** and set `EXPO_PUBLIC_API_URL` to the publicly reachable HTTPS backend URL ending in `/api`. Add it to the `preview` environment for preview APKs and `production` for store builds. Rebuild and publish the app after changing the value; an already-installed build keeps its old URL.

The backend host also needs `MONGODB_URI` set to a reachable MongoDB deployment such as MongoDB Atlas, and `JWT_SECRET` set to a private random value. Do not put either backend value in an `EXPO_PUBLIC_` variable or in the mobile app. The local `mongodb://localhost:27017/roadguardian` setting is only for a MongoDB service running on the same machine as the backend.

`MONGODB_URI` is now required in every backend environment. For local development, set it to `mongodb://localhost:27017/roadguardian` in `backend/.env`. Optional overrides belong in ignored `backend/.env.local`, which the server loads before `backend/.env`. For a hosted backend, set the URI in the backend host's private environment settings and include the database name `roadguardian`. The server waits for MongoDB before accepting requests, and `/api/health` reports the database state and database name. A failed database connection stops backend startup instead of reporting healthy.

If Atlas has no existing cluster for this project, a Free (M0) cluster is intended for small development environments; choose the same cloud region as the backend where possible. Create a database user limited to read/write access on `roadguardian`, and allowlist the backend host's outbound IP in Atlas Network Access. Avoid `0.0.0.0/0`, which permits connections from any IP. Atlas Free cluster details: [MongoDB docs](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/); [IP access list security](https://www.mongodb.com/docs/atlas/security/ip-access-list/). Confirm whether a cluster already exists before creating one.

The mobile app stores native login tokens with Expo SecureStore (Android Keystore and iOS Keychain); existing tokens are migrated from AsyncStorage. On web, it continues to use the web storage adapter. Updating native dependencies requires a new EAS build.

Run `npm test` in `backend/` for the default suite. Run `npm run test:integration` to verify registration, login, token-protected profile access, pothole creation, persistence, and nearby retrieval against the selected `MONGODB_URI` (shell environment first, then ignored `.env.local`, then `.env`). It writes uniquely named temporary records and deletes only those exact records after verification. Set `MONGODB_URI=mongodb://localhost:27017/roadguardian` in the shell when you specifically want the local database.

See [AUTH_LOGIN_SIGNUP_LOOP.md](AUTH_LOGIN_SIGNUP_LOOP.md) for the investigation and change log.
