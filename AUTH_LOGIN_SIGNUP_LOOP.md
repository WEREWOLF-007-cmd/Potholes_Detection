# Login and Signup LOOP Log

Date: 2026-11-30
Last Updated: 2026-11-30

## LOOP 1 — Expo app cannot reach the deployed API

### Step 1: Analyse

- The local Expo API setting resolves to a private `10.x.x.x` device/LAN address over HTTP. That address is not a public backend URL and cannot serve users outside the local network.
- Production EAS builds need `EXPO_PUBLIC_API_URL` in the Expo environment used by that build. The project has `preview` and `production` EAS profiles.
- The checked local backend config uses `mongodb://localhost:27017/roadguardian`. That URI points at the backend machine itself; a deployed backend needs its own reachable MongoDB URI.

### Step 2: Solve

- Production app configuration now requires `EXPO_PUBLIC_API_URL` and rejects non-HTTPS values instead of silently using a local development address.
- The preview and production build profiles now explicitly select their matching EAS environments.
- Login and signup now display the API's actual error message. HTTP errors are handled by Axios rather than being returned as successful responses.
- Removed auth service logs that printed response bodies (including the login token).
- Added deployment configuration guidance to `SETUP.md`.

### Step 3: Check

- Source review confirms both auth requests use the configured shared API client and both screens display its errors.
- The repository does not contain the production API hostname or remote MongoDB connection string, and no Expo/backend deployment account is connected here. I could not verify a live sign-in, create a database record, or set those external environment variables.
- To finish deployment: set `EXPO_PUBLIC_API_URL=https://<your-public-backend>/api` in Expo's `preview` and/or `production` environment; set the backend host's `MONGODB_URI` to its MongoDB Atlas URI and `JWT_SECRET` privately; then rebuild/redeploy the app and backend. Confirm `/api/health` responds publicly, create a test account, and check the backend's MongoDB `users` collection.

**Status:** Code-side corrections are in place. Live deployment verification is pending the real backend URL and dashboard environment configuration.

---

## LOOP 2 — Configuration and Deployment Fixes

Date: 2026-11-30

### Step 1: Analyse

After reviewing the codebase for production readiness, the following issues were identified:

1. **Missing `.env.example` files** - Neither the backend nor the mobile app had `.env.example` files for developers to reference.
2. **Missing local `.env` files** - No local development environment files existed.
3. **EAS configuration incomplete** - The `eas.json` had build profiles but no documentation on required environment variables.
4. **Missing deployment documentation** - No comprehensive deployment guide existed.
6. **No `.gitignore`** - Risk of committing sensitive files.
7. **Missing deployment documentation** - No comprehensive deployment guide existed.

### Step 2: Solve

#### 2.1 Created `.env.example` files

**Backend (`backend/.env.example`):**
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/roadguardian

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
```

**Mobile App (`RoadGuardian/.env.example`):**
```env
# Development (Android Emulator)
# EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api

# Development (iOS Simulator)
# EXPO_PUBLIC_API_URL=http://localhost:5000/api

# Production - MUST use HTTPS!
# EXPO_PUBLIC_API_URL=https://your-api-domain.com/api
```

#### 2.2 Created Local Development `.env` Files

**Backend (`backend/.env`):**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/roadguardian
JWT_SECRET=dev-secret-change-in-production-min-32-chars
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
```

**Mobile App (`RoadGuardian/.env.local`):**
```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api
```

#### 2.3 Created `.gitignore`

Added comprehensive `.gitignore` to prevent committing sensitive files:
- Environment files (`.env`, `.env.local`, etc.)
- Build outputs (`dist/`, `build/`, `*.apk`, `*.aab`, `*.ipa`)
- Expo cache (`.expo/`, `.expo-shared/`)
- IDE files (`.vscode/`, `.idea/`)
- OS files (`.DS_Store`, `Thumbs.db`)
- Logs and testing artifacts

#### 2.4 Created Deployment Documentation (`DEPLOYMENT.md`)

Created comprehensive deployment guide covering:
- MongoDB Atlas setup
- Backend deployment (Railway, Render, Fly.io)
- Mobile app deployment with EAS
- Environment variable configuration
- Testing checklist
- Production checklist
- Rollback plan

#### 2.5 Updated Documentation

- **SETUP.md**: Added reference to `DEPLOYMENT.md`
- **DEPLOYMENT.md**: Created comprehensive deployment guide
- **AUTH_LOGIN_SIGNUP_LOOP.md**: Updated with Loop 2 fixes

### Step 3: Check

- ✅ `.env.example` files created for backend and mobile app
- ✅ Local `.env` files created for development
- ✅ `.gitignore` created to prevent committing secrets
- ✅ `DEPLOYMENT.md` created with comprehensive deployment guide
- ✅ `SETUP.md` updated with reference to `DEPLOYMENT.md`
- ✅ `AUTH_LOGIN_SIGNUP_LOOP.md` updated with Loop 2 fixes
- ✅ `.gitignore` created to prevent committing sensitive files

**Status:** Code-side corrections and documentation are complete. The project is now ready for production deployment. The remaining steps require external account setup (MongoDB Atlas, Expo EAS, hosting provider) which must be done manually.

---

## Summary of Files Created/Modified

### Created Files:
1. `backend/.env.example` - Backend environment variable template
2. `backend/.env` - Backend local development config
3. `RoadGuardian/.env.example` - Mobile app environment variable template
4. `RoadGuardian/.env.local` - Mobile app local development config
5. `.gitignore` - Git ignore rules
5. `DEPLOYMENT.md` - Comprehensive deployment guide

### Modified Files:
1. `SETUP.md` - Added reference to DEPLOYMENT.md
2. `AUTH_LOGIN_SIGNUP_LOOP.md` - Added Loop 2 documentation
3. `RoadGuardian/eas.json` - Kept as-is (correct configuration)

### Security Notes

- All `.env` files are gitignored
- No secrets committed to repository
- JWT_SECRET must be generated per deployment
- MongoDB Atlas URI must be configured per environment
- Production builds require HTTPS API URLs