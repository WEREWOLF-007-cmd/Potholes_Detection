# Login and Signup LOOP Log

Date: 2026-11-30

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
