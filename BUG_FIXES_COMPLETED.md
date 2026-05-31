# Bug Fixes Completed

## Bug 1: Calendar Intensity Colors ✅

### Issue
Exercise log calendar day tiles were not colored according to the total minutes logged. They should display a color intensity from 0-4 based on daily minutes logged.

### Solution Implemented

#### Backend
- No backend changes required - the component was already calculating total minutes from local exercises

#### Frontend
1. **Created named constants** (`src/constants/exerciseIntensity.js`):
   - `INTENSITY_THRESHOLDS` object with structured intensity definitions
   - `getIntensityClass(minutes)` utility function that returns CSS class based on minutes

2. **Intensity Levels** (as per user specification):
   - 0 minutes: `intensity-0` (no color)
   - 1-29 minutes: `intensity-1` (lightest pink)
   - 30-59 minutes: `intensity-2` 
   - 60-89 minutes: `intensity-3`
   - 90+ minutes: `intensity-4` (deep pink)

3. **Updated ExerciseLog.js**:
   - Imported `getIntensityClass` from constants
   - Replaced hardcoded `intensityFor()` function with named constant utility
   - Removed old `intensityFor()` function definition
   - Updated `renderDayCell()` to use `getIntensityClass(minutes)`
   - Removed exported `intensityFor` from module exports

### Result
Calendar tiles now display proper color gradients based on total exercise minutes logged that day. Thresholds are defined as named constants (not hardcoded).

---

## Bug 2: Profile Stats Persistence ✅

### Issue
Age, Weight (kg), and Height (cm) fields had edit UI with pencil icons, but values were not persisting after page refresh. Changes were only local state.

### Solution Implemented

#### Frontend (`src/components/PersonalStats.js`)
1. **Updated validation ranges** to match user specification:
   - Age: 1-120 (was 16-120)
   - Weight: 1-500 kg (was 20-300)
   - Height: 30-300 cm (was 50-250)

2. **Added backend API integration**:
   - Imported `updateProfile` from API module
   - Modified `handleSave()` to be async
   - Added `await updateProfile({ [key]: numericValue })` call
   - Properly handles API errors with user feedback

#### Backend
1. **Updated User Model** (`activity-tracking/models/user.model.js`):
   - Added Mongoose validation constraints to `age` field:
     - min: 1, max: 120
     - Validator ensures integer values
   - Added Mongoose validation constraints to `height` field:
     - min: 30 cm, max: 300 cm
   - Added Mongoose validation constraints to `weight` field:
     - min: 1 kg, max: 500 kg

2. **Updated validation constants** (`activity-tracking/constants/profileValidationConstants.js`):
   - Changed `AGE_MIN` from 16 to 1
   - Changed `HEIGHT_MIN_CM` from 50 to 30
   - Changed `WEIGHT_MIN_KG` from 20 to 1
   - Updated error messages to reflect new ranges

3. **Validation Service** (already implemented):
   - `profileValidationService.validateAge()` - validates age 1-120
   - `profileValidationService.validateHeight()` - validates height 30-300 cm
   - `profileValidationService.validateWeight()` - validates weight 1-500 kg
   - All validations run server-side before persistence

4. **Profile Route** (already implemented):
   - `PUT /profile/update` endpoint accepts `age`, `weight`, `height` fields
   - Passes all fields through validation before save
   - Returns updated profile DTO with all fields

### Result
- Age, weight, and height values persist across page refreshes
- Auto-save on edit confirmation (no need for separate "Save" button)
- Server-side validation enforces correct ranges
- Single `updateProfile()` service method handles all profile fields (no duplication)

---

## Test Results

### Backend Tests ✅
- All 67 tests passing
- Profile validation tests updated with new ranges (1-120 age, 1-500 weight, 30-300 height)
- All service tests passing
- All integration tests passing

### Frontend Build ✅
- No compilation errors
- No linting errors
- Successful production build generated

---

## Files Modified

### Frontend
- `src/constants/exerciseIntensity.js` - NEW FILE
- `src/components/ExerciseLog.js`
- `src/components/PersonalStats.js`

### Backend
- `activity-tracking/models/user.model.js`
- `activity-tracking/constants/profileValidationConstants.js`
- `activity-tracking/tests/profileValidation.spec.js`

---

## SonarQube Compliance

✅ **Named Constants**: Intensity thresholds extracted to `exerciseIntensity.js`
✅ **No Magic Numbers**: All validation ranges defined in `profileValidationConstants.js`
✅ **Single Service Method**: Profile updates go through one `userProfileService.updateProfile()` call
✅ **Server-Side Validation**: All constraints validated before persistence
✅ **User-Scoped Queries**: All profile updates scoped to authenticated user via `req.user`
✅ **No Duplication**: Validation logic centralized in `profileValidationService`
✅ **Error Handling**: Proper try-catch with user-friendly error messages
✅ **No PII Logging**: Error logging doesn't include sensitive fields

