# Streak Display Debug Guide

## ✅ Backend Status (VERIFIED WORKING)

The backend streak API is fully functional and returning correct data:

```bash
# Test endpoint for alessia123
curl http://localhost:5300/streak?username=alessia123

# Response:
# {
#   "currentStreak": 1,
#   "longestStreak": 3,
#   "lastLoggedDate": "2026-05-29T00:00:00.000Z",
#   "streakFreezeCount": 1,
#   "streakFreezeDates": []
# }
```

### Verified Users with Streak Data:
- **alessia123**: currentStreak=1, longestStreak=3
- **alessia**: currentStreak=2, longestStreak=2
- **alesscol7**: currentStreak=1, longestStreak=1

## 🔍 Frontend Debugging Steps

### Step 1: Verify You're Logged In
1. Open http://localhost:3000
2. Check if you see the app (not redirected to login)
3. Check the top navigation - you should see your username

### Step 2: Navigate to Statistics Page
1. Click on "Statistics" in the navigation (or go to http://localhost:3000/statistics)
2. If you get redirected to login, you're not logged in

### Step 3: Open Browser Console
1. Press **F12** to open Developer Tools
2. Click the **Console** tab
3. Look for logs starting with `[Statistics]` or `[App]`

### Step 4: Check Console Logs

**Expected logs when fetching streak:**
```
[Statistics] fetchStreak called - currentUser: alessia123 userToFetch: alessia123
[Statistics] Fetching streak from URL: http://localhost:5300/streak?username=alessia123
[Statistics] ✅ Streak API response received: {currentStreak: 1, longestStreak: 3, ...}
[Statistics] ✅ Setting streak summary: {currentStreak: 1, longestStreak: 3, ...}
```

**If you see these logs but streak still shows 0:**
- The API is being called ✅
- The response is received ✅
- But the UI is not updating (this would be a rendering issue)

**If you DON'T see these logs:**
- Check if `currentUser` is empty (would show: `currentUser: ''`)
- If empty, component is not fetching (this is the issue we're debugging)

## 🚀 Quick Test Commands

### Test streak endpoint directly
```bash
# For alessia123
curl http://localhost:5300/streak?username=alessia123 | jq '.'

# For all users
for user in alesscol7 alessia alessia123; do
  echo "=== $user ==="
  curl -s "http://localhost:5300/streak?username=$user" | jq '.currentStreak, .longestStreak'
done
```

### Verify exercises exist for a user
```bash
curl http://localhost:5300/exercises?username=alessia123 | jq 'length'  # Should show > 0
```

## 📝 Recent Changes Made

1. **Statistics Component** (`frontend/src/components/statistics.js`):
   - Added fallback to use `localStorage.getItem('username')` if `currentUser` prop is empty
   - Added comprehensive debug logging with ✅ and ❌ indicators
   - Fixed useEffect dependency chain for streak fetching

2. **Migration Script** (`activity-tracking/scripts/recalculate-streaks.js`):
   - Backfilled historical exercise data into streak calculations
   - Processed 3 users successfully (alessia123, alessia, alesscol7)

3. **Backend Models/Routes**:
   - User model extended with `streakFreezeCount` and `streakFreezeDates` fields
   - `/streak` endpoint returns all necessary data including freeze count
   - `/streak/freeze` endpoint allows consuming freeze tokens

## ✨ Expected Behavior

When you open http://localhost:3000/statistics while logged in as **alessia123**:

- **Current Streak**: Should show **1** day (with flame icon)
- **Best Streak**: Should show **3** days
- **Freeze Button**: Should show with "1" indicator (can use once)

When you click the freeze button:
- Current streak continues even if you miss tomorrow
- Freeze count decrements from 1 to 0
- Button becomes disabled

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Streak shows 0 but console logs show correct data | Frontend rendering issue - check if StatsTopCards component is receiving props correctly |
| No console logs appear | currentUser might be empty - check if user is actually logged in |
| 404 error in console | Backend may have restarted - restart frontend to ensure it connects to running backend |
| Old data showing | Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete) and reload |

## 🔗 Frontend Component Structure

```
App.js (currentUser state)
  └─> Statistics.js (receives currentUser prop)
       ├─> Fetches /streak endpoint
       ├─> Receives streak data: {currentStreak, longestStreak, streakFreezeCount}
       └─> StatsTopCards.js (displays streak cards with freeze button)
```

## 📍 Key Files for Reference

- Backend streak calculation: `activity-tracking/services/streak.service.js`
- Backend routes: `activity-tracking/routes/streak.js`
- Frontend component: `frontend/src/components/statistics.js`
- Migration script: `activity-tracking/scripts/recalculate-streaks.js`
