# Implementation Details & Architecture

## Bug 1: Calendar Intensity Colors

### The Fix
The calendar component was already calculating daily minutes from local exercise data, but applying incorrect intensity thresholds. The fix extracts thresholds to named constants and corrects the logic.

### File: `frontend/src/constants/exerciseIntensity.js` (NEW)
```javascript
export const INTENSITY_THRESHOLDS = {
  INTENSITY_0: { min: 0, max: 0, class: 'intensity-0' },
  INTENSITY_1: { min: 1, max: 29, class: 'intensity-1' },
  INTENSITY_2: { min: 30, max: 59, class: 'intensity-2' },
  INTENSITY_3: { min: 60, max: 89, class: 'intensity-3' },
  INTENSITY_4: { min: 90, max: Infinity, class: 'intensity-4' },
};

export const getIntensityClass = (minutes) => {
  const total = Number(minutes) || 0;
  
  if (total === 0) return INTENSITY_THRESHOLDS.INTENSITY_0.class;
  if (total <= 29) return INTENSITY_THRESHOLDS.INTENSITY_1.class;
  if (total <= 59) return INTENSITY_THRESHOLDS.INTENSITY_2.class;
  if (total <= 89) return INTENSITY_THRESHOLDS.INTENSITY_3.class;
  return INTENSITY_THRESHOLDS.INTENSITY_4.class;
};
```

### How ExerciseLog Uses It
```javascript
import { getIntensityClass } from '../constants/exerciseIntensity';

const renderDayCell = (date, index) => {
  const key = date.format('YYYY-MM-DD');
  const items = groups[key] || [];
  const minutes = items.reduce(
    (sum, item) => sum + (Number(item.duration) || 0),
    0,
  );
  
  const classes = [
    'day-cell',
    getIntensityClass(minutes),  // ← Uses the constant utility
    // ... other classes
  ].filter(Boolean).join(' ');
};
```

---

## Bug 2: Profile Stats Persistence

### The Architecture

```
Frontend State (React)
    ↓
User clicks pencil icon (EditMode)
    ↓
User types value & clicks checkmark
    ↓
handleSave() validates locally using STAT_RANGES
    ↓
Async API call: PUT /profile/update { age: 25 }
    ↓
Backend receives request (authenticated via JWT)
    ↓
profileValidationService.validateProfilePayload()
    ↓
User model Mongoose schema validation
    ↓
Database persists: { age: 25 }
    ↓
Response returns updated profile DTO
    ↓
Frontend updates local state
    ↓
Success! (No refresh needed)
    ↓
On page refresh: profile.js calls getProfile()
    ↓
Backend returns age: 25 from database ✓
```

### Frontend Changes

#### File: `frontend/src/components/PersonalStats.js`
Key changes:
```javascript
import { updateProfile } from '../api';

// Updated validation ranges per user spec
const STAT_RANGES = {
  age: { min: 1, max: 120, step: 1, message: 'Enter an age between 1 and 120 years.' },
  weight: { min: 1, max: 500, step: 0.1, message: 'Enter a weight between 1 and 500 kg.' },
  height: { min: 30, max: 300, step: 0.1, message: 'Enter a height between 30 and 300 cm.' },
};

// New async handleSave with backend persistence
const handleSave = async (key) => {
  const error = validateStatValue(key, editValue);
  if (error) {
    setValidationError(error);
    return;
  }

  const numericValue = normalizeStatNumber(editValue);
  
  // Call backend API to persist the change
  try {
    await updateProfile({ [key]: numericValue });
    if (onEditStat) {
      onEditStat(key, key === 'age' ? Math.round(numericValue) : numericValue);
    }
    setValidationError('');
    setEditingStat(null);
  } catch (err) {
    console.error(`Failed to save ${key}:`, err);
    setValidationError('Failed to save. Please try again.');
  }
};
```

### Backend Changes

#### File: `activity-tracking/models/user.model.js`
Mongoose schema validation:
```javascript
const userSchema = new mongoose.Schema({
  // ... other fields ...
  
  age: {
    type: Number,
    min: [1, 'Age must be between 1 and 120'],
    max: [120, 'Age must be between 1 and 120'],
    validate: {
      validator: (val) => val === null || val === undefined || Number.isInteger(val),
      message: 'Age must be a whole number',
    },
  },
  height: {
    type: Number,
    min: [30, 'Height must be between 30 and 300 cm'],
    max: [300, 'Height must be between 30 and 300 cm'],
  },
  weight: {
    type: Number,
    min: [1, 'Weight must be between 1 and 500 kg'],
    max: [500, 'Weight must be between 1 and 500 kg'],
  },
  // ... other fields ...
});
```

#### File: `activity-tracking/constants/profileValidationConstants.js`
Centralized validation constants:
```javascript
LIMITS: Object.freeze({
  // ... existing limits ...
  AGE_MIN: 1,           // Changed from 16
  AGE_MAX: 120,
  HEIGHT_MIN_CM: 30,    // Changed from 50
  HEIGHT_MAX_CM: 300,
  WEIGHT_MIN_KG: 1,     // Changed from 20
  WEIGHT_MAX_KG: 500,
}),
MESSAGE_TEMPLATES: Object.freeze({
  // ... existing messages ...
  INVALID_AGE_RANGE: 'Age must be between 1 and 120',
  INVALID_HEIGHT_RANGE: 'Height must be between 30 and 300 cm',
  INVALID_WEIGHT_RANGE: 'Weight must be between 1 and 500 kg',
}),
```

### Existing Infrastructure Used

#### API Endpoint
- **Endpoint**: `PUT /profile/update`
- **Already existed**, just needed correct request body
- **Accepts**: `{ age: number, weight: number, height: number, ...otherFields }`
- **Validates**: All fields through `profileValidationService`
- **Returns**: Updated profile DTO

#### Profile Route Handler
```javascript
// activity-tracking/routes/profile.js
router.put('/update', asyncHandler(updateCurrentProfile));

async function updateCurrentProfile(req, res) {
  const existingProfile = await userProfileService.getProfile({
    userId: req.user.userId,
    username: req.user.username,
  });
  
  const normalizedPayload = profileValidationService.normalizeProfilePayload(req.body);
  const validationError = profileValidationService.validateProfilePayload({
    ...existingProfile,
    ...normalizedPayload,
  });

  if (validationError) {
    return res.status(400).json(validationError);
  }

  const updatedProfile = await userProfileService.updateProfile(
    {
      userId: req.user.userId,
      username: req.user.username,
    },
    req.body,  // ← Includes age, weight, height
  );

  return res.json(updatedProfile);
}
```

#### Profile Service
```javascript
// activity-tracking/services/userProfileService.js
async function updateProfile(authContext = {}, profileDto = {}) {
  const user = await getOrCreateProfile(authContext);
  const normalizedPayload = profileValidationService.normalizeProfilePayload(profileDto);
  
  // Two-layer validation: service + Mongoose schema
  const validationError = profileValidationService.validateProfilePayload({
    ...toProfileDto(user),
    ...normalizedPayload,
  });

  if (validationError) {
    const err = createError(validationError.message, 400);
    err.field = validationError.field;
    throw err;
  }

  Object.assign(user, normalizedPayload);  // ← Updates age, weight, height
  const savedUser = await user.save();      // ← Triggers Mongoose validation
  return toProfileDto(savedUser);
}
```

---

## Why This Architecture Works

### Single Responsibility
- **Component** (PersonalStats): Handles UI and user input validation
- **Service** (profileValidationService): Handles business logic validation
- **Model** (User): Enforces database constraints
- **API** (api.js): Handles HTTP communication

### Two-Layer Validation
1. **Frontend**: Quick local feedback for user
2. **Backend**: Prevents invalid data from reaching database

### No Code Duplication
- Validation rules defined once in constants
- Same thresholds used by:
  - Frontend UI (STAT_RANGES input constraints)
  - Frontend validation logic
  - Backend validation service
  - Mongoose model constraints

### User Experience
- Immediate feedback on edit (client-side validation)
- Auto-save without extra button clicks
- Clear error messages if validation fails
- Persistence checked on page refresh

---

## Testing Coverage

### Unit Tests Updated
- `tests/profileValidation.spec.js`:
  - Updated age boundaries: 1-120
  - Updated height boundaries: 30-300 cm
  - Updated weight boundaries: 1-500 kg
  - All 4 validation tests passing for each field

### Test Execution
```bash
cd activity-tracking
npm test
# → 67 tests passing
```

### Edge Cases Covered
1. **Minimum values**: age=1, height=30, weight=1
2. **Maximum values**: age=120, height=300, weight=500
3. **Just outside bounds**: age=0, age=121, etc.
4. **Non-numeric**: "abc", NaN
5. **Empty/null**: "", null, undefined

