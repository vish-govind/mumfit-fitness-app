# JWT Authentication, Error Handling, and CI Debugging Runbook

## Purpose
This document records all JWT-related changes implemented on branch `SCRUM-28-switch-to-user-id`, plus the CI lint fix that was applied in this branch but may not yet be in `main`.

---

## 1) JWT Implementation Summary

### Auth Service (Spring Boot)
- File changed: `authservice/src/main/java/com/authservice/auth/controller/AuthController.java`
  - `/api/auth/login` now returns JSON with:
    - `token`
    - `userId`
    - `username`
  - Token is generated only after password verification.

- File added: `authservice/src/main/java/com/authservice/auth/util/JwtTokenProvider.java`
  - Provides:
    - `generateToken(userId)`
    - `validateToken(token)`
    - `getUserIdFromToken(token)`
  - Uses HS256 signing and expiration.

- File changed: `authservice/src/main/resources/application.properties`
  - JWT secret now supports environment with fallback:
    - `jwt.secret=${JWT_SECRET:local_dev_jwt_secret_change_me_1234567890}`
  - Expiry configured:
    - `jwt.expiration.ms=86400000`

- File changed: `authservice/build.gradle.kts`
  - Added JWT dependencies (Kotlin DSL syntax).

### Activity Tracking Service (Node/Express)
- File changed: `activity-tracking/middleware/authMiddleware.js`
  - Requires `Authorization: Bearer <token>` header.
  - Verifies JWT with shared secret.
  - Extracts user id from token subject and sets:
    - `req.user.userId`
  - Returns clear 401/500 errors for missing/invalid token or missing production secret.

- File changed: `activity-tracking/routes/profile.js`
  - `GET /profile` uses `req.user.userId` from JWT.
  - `POST /profile` only allows safe fields:
    - `firstName`, `lastName`, `email`, `bio`
  - Response is sanitized to avoid leaking sensitive fields.

- Files changed: `activity-tracking/package.json`, `activity-tracking/package-lock.json`
  - Added `jsonwebtoken` dependency.

### Frontend
- File changed: `frontend/src/components/login.js`
  - Stores login response values in localStorage:
    - `authToken`
    - `userId`
    - `username`
  - Uses environment-aware auth URL resolution.

- File changed: `frontend/src/api.js`
  - Axios request interceptor adds:
    - `Authorization: Bearer <token>`
  - Axios response interceptor handles 401 globally:
    - clears localStorage auth values
    - redirects to `/login`

- File changed: `frontend/src/App.js`
  - Restores login session on refresh if token exists.
  - Clears all auth values on logout.

- File changed: `frontend/src/components/updateProfileForm.js`
  - Uses JWT-protected API calls without passing username/userId manually.

- File changed: `frontend/src/components/signup.js`
  - Uses environment-aware auth URL.
  - Redirects to login after signup (no fake logged-in state without JWT).

- File added: `frontend/src/utils/getServiceUrl.js`
  - Shared helper for local/Codespaces/env URL handling.

- File changed: `docker-compose.yml`
  - Added shared `JWT_SECRET` env var to `authservice` and `activity-tracking`.

---

## 2) JWT Error Handling Behavior

### Expected Errors
- Missing Authorization header:
  - `401 {"error":"Missing or invalid Authorization header."}`
- Invalid or expired token:
  - `401 {"error":"Invalid or expired token."}`
- Missing secret in production mode:
  - `500 {"error":"JWT secret not configured."}`
- Invalid credentials on login:
  - `401 "Invalid credentials"`

### Why this is important
- Prevents trusting client-provided username/user id.
- Prevents unauthorized profile access.
- Makes authentication failures explicit and debuggable.

---

## 3) Terminal Test Commands (JWT)

From project root:

```bash
cd /Users/alessiacolumban/MLA-group-c-team4
docker compose build authservice activity-tracking frontend
docker compose up -d mongodb authservice activity-tracking frontend
```

Create test user:

```bash
curl -s -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"username":"jwt_terminal_test","password":"Pass123!"}'
```

Login and get token:

```bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"jwt_terminal_test","password":"Pass123!"}' | jq -r '.token')
```

Call protected profile endpoint:

```bash
curl -s -X GET http://localhost:5300/profile \
  -H "Authorization: Bearer $TOKEN"
```

Negative tests:

```bash
curl -s -X GET http://localhost:5300/profile
curl -s -X GET http://localhost:5300/profile -H "Authorization: Bearer invalid.token.value"
```

---

## 4) Common Debugging Checklist (Team)

If login/auth works for one developer but not others:

1. Confirm correct branch:
   - `git branch --show-current`
2. Pull latest:
   - `git pull`
3. Rebuild containers after auth changes:
   - `docker compose down`
   - `docker compose build --no-cache authservice activity-tracking frontend`
   - `docker compose up -d`
4. Test with fresh account using curl.
5. Confirm token exists in localStorage after login.
6. Confirm request has `Authorization: Bearer <token>`.

---

## 5) CI Error From Last Week (Fixed in this branch)

### Issue
CI failed during frontend build because warnings are treated as errors in CI (`process.env.CI=true`):

- File: `frontend/src/components/journal.js`
- Error:
  - `React Hook useEffect has a missing dependency: 'fetchExercises'` (`react-hooks/exhaustive-deps`)

### Fix Applied
- Updated `journal.js` to use `useCallback` for `fetchExercises`.
- Updated `useEffect` dependency to include the memoized function.

### Why this works
- Removes lint warning.
- Keeps effect dependencies explicit and stable.
- Prevents CI failure on warning-as-error settings.

### Note
This fix exists in this branch and should be merged to `main` if not already present.

---

## 6) Recommended Follow-Up
- Merge this branch via PR with this runbook attached.
- Keep a team page in Confluence and link this document.
- Add a short `.env.example` for local setup consistency.
