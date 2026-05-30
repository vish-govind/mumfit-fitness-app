const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  authUserId: { type: String, unique: true, sparse: true },
  username: { type: String, required: true, unique: true },
  firstName: String,
  lastName: String,
  email: String,
  phone: String,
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
  bio: String,
  current_streak: { type: Number, default: 0, alias: 'currentStreak' },
  best_streak: { type: Number, default: 0, alias: 'bestStreak' },
  lastLoggedDate: { type: Date, default: null },
  streakFreezeCount: { type: Number, default: 1 },
  streakFreezeDates: [{ type: Date }],
});

module.exports = mongoose.model('User', userSchema);
