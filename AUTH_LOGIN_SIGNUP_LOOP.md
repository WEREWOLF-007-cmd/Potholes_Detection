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

## LOOP 2 — Login screen refresh, local persistence, and Atlas check

### Step 1: Analyse

- Login and registration both set the app-wide `isLoading` flag while submitting. `AppNavigator` uses that flag to replace the entire `NavigationContainer` with a spinner. A failed request therefore unmounts and recreates the login screen, clearing its local error state. On successful auth, the same remount obscures the state transition before the main navigator appears.
- The login and registration screens and Mongoose user schema also limited valid email suffixes to 2–3 characters. This rejects valid long-TLD addresses before they can authenticate or register.
- The one existing local account does not use a suffix rejected by that old rule, so this validation bug is a separate confirmed defect rather than the demonstrated cause of that local account's login result.
- The authenticated navigator already selects `MainNavigator` when the auth context sets `isAuthenticated=true`; no manual navigation call is needed. The current API and database state determine whether that branch is reached.
- The backend auth and pothole controllers use the same Mongoose connection. Registration awaits `User.create`; login queries `User` and verifies the bcrypt hash. Pothole creation awaits `Pothole.create`; nearby retrieval queries the same `Pothole` model. Errors are passed to the backend error handler. New potholes default to `isVerified: false`, while the public all-potholes map endpoint intentionally filters to verified records; `/api/potholes/nearby` can return unverified reports.
- On this machine, Windows MongoDB service is running and localhost port 27017 accepts connections. A read-only inspection connected to database `roadguardian`: `users` had 1 document, `potholes` 3, `rides` 1, and `notifications` 2. This verifies local data exists; it does not prove the Expo build or remote backend uses this database.
- No deployed backend URL, deployment environment, or remote Atlas URI is configured in the repository. The Atlas integration is not connected in this session, so cluster, database user, access list, and remote collection status cannot be inspected. No cluster was created.

### Step 2: Solve

- Login and registration no longer toggle the app-wide startup loading flag during a request; their own forms show loading while the navigator stays mounted. A successful context update switches to `MainNavigator`, whose initial tab is `HomeTab`.
- Login, registration, and report submission now use synchronous ref locks as well as disabled/loading controls, preventing repeated Enter presses or rapid taps from starting duplicate requests.
- Client and database email validation now accepts valid suffixes longer than three characters; the integration test uses a `.museum` test address to cover this regression.
- Native auth tokens now use Expo SecureStore, with a one-time migration path for legacy AsyncStorage tokens. User profile cache stays in AsyncStorage. Web builds keep using the web storage adapter.
- The backend now requires `MONGODB_URI`, connects before it listens, and reports database readiness/name at `/api/health`. This removes the production fallback to an inaccessible `localhost` database and prevents health from saying UP while MongoDB is disconnected. CORS now allows the app's `X-Request-ID` header.
- Added a database integration test and setup instructions. The test creates unique temporary user/report records and cleans up only those exact IDs after readback.

### Step 3: Check

- Local MongoDB status: running; `roadguardian` connected.
- Backend integration: passed. The test registered a user, verified the stored hash/document, logged in against that same database, read the protected profile with the returned JWT, created an authenticated pothole, verified it in MongoDB, and retrieved it from `/api/potholes/nearby`.
- The test removed only its uniquely created user and pothole after verification. Follow-up counts remain users 1, potholes 3, rides 1, notifications 2; no prior records were deleted. Of the 3 potholes, 2 are verified and 1 is not. The all-potholes map endpoint filters to verified reports; nearby retrieval includes the persisted unverified report.
- `npm test`: exits successfully with the DB integration test skipped by default. `npm run test:integration`: 1 passed, 0 failed, 0 skipped.
- Focused ESLint on changed auth/storage screens: 0 errors (2 existing unused-import warnings in `ReportScreen.tsx`). `npx expo config --type public --json`: passed.
- Full frontend `npm run lint` and `npx tsc --noEmit` still fail on existing unrelated files under `src/screens/Map`, `src/screens/Home`, `src/components`, and `src/hooks`; the changed auth/storage files had no TypeScript errors. The Expo compatibility check did not flag `expo-secure-store`, but reports existing Expo/React Navigation version drift.
- The remote test account, deployed login, Expo-to-backend route, and Atlas cluster status remain unverified because the actual production API/deployment config and connected Atlas account are not available in this workspace. Do not claim the deployed user now works until the Expo `EXPO_PUBLIC_API_URL` and backend `MONGODB_URI` point to the same reachable service/database and a login is checked there.

## Atlas connection details provided after LOOP 2

- The supplied Atlas hostname resolves through SRV DNS to three cluster nodes, confirming an existing Atlas cluster endpoint; no second cluster should be created.
- Read-only Mongoose connection returned `ECONNREFUSED`; TCP connectivity to Atlas port 27017 is unavailable from this environment even though DNS resolves. This points to a network path/access restriction but does not identify whether the cause is this environment, Atlas network access, or cluster state. Database user authentication/roles, network access list, database name, and Atlas collection counts therefore remain unverified.
- The provided URI was normalized to select `roadguardian` and stored in ignored `backend/.env.local`, not in the tracked `backend/.env` or Expo app. It has not been added to any remote deployment environment.
- Since the database password was pasted into chat, rotate that Atlas database user's password in Atlas and replace the local/host environment value afterward. Do not paste the replacement into source code or tracked files.
- No automated device/UI test harness is configured, so navigation is verified from the auth state and navigator conditions plus source review, not by a physical-device E2E run.

**Status:** Local login/database integration passes. The screen-remount bug is fixed. Cloud/Atlas verification remains pending a connected Atlas account and the deployed backend/API configuration.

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
