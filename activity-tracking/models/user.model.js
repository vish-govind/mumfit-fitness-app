const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  authUserId: { type: String, unique: true, sparse: true },
  username: { type: String, required: true, unique: true },
  firstName: String,
  lastName: String,
  email: String,
  phone: String,
  age: Number,
  height: Number,
  weight: Number,
  bio: String
  ,
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  lastLoggedDate: { type: Date, default: null },
  streakFreezeCount: { type: Number, default: 1 },
  streakFreezeDates: [{ type: Date }],
});

module.exports = mongoose.model('User', userSchema);
