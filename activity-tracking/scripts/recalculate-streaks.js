#!/usr/bin/env node

const mongoose = require('mongoose');
const Exercise = require('../models/exercise.model');
const User = require('../models/user.model');
const { calculateStreak } = require('../services/streak.service');
const { startOfDay } = require('../utils/dateUtils');
const config = require('../config.json');
require('dotenv').config();

const mongoUri = process.env.MONGODB_URI || config.mongoUri || 'mongodb://localhost:27017/mla-fitnessapp';

async function recalculateStreaks() {
  try {
    await mongoose.connect(mongoUri, { useNewUrlParser: true });
    console.log('Connected to MongoDB');

    // Get all unique usernames from exercises
    const usernames = await Exercise.distinct('username');
    console.log(`Found ${usernames.length} users with exercises`);

    for (const username of usernames) {
      // Get all exercises for this user, sorted by date
      const exercises = await Exercise.find({ username }).sort({ date: 1 }).exec();

      if (exercises.length === 0) {
        console.log(`  ${username}: no exercises`);
        continue;
      }

      // Calculate streak from scratch
      let currentStreak = 0;
      let longestStreak = 0;
      let lastLoggedDate = null;

      for (const exercise of exercises) {
        const result = calculateStreak({
          lastLoggedDate,
          currentStreak,
          longestStreak,
          newLogDate: exercise.date,
        });

        currentStreak = result.currentStreak;
        longestStreak = result.longestStreak;
        lastLoggedDate = result.lastLoggedDate;
      }

      // Update or create user with calculated streaks
      let user = await User.findOne({ username }).exec();

      if (user === null) {
        user = new User({
          username,
          currentStreak,
          longestStreak,
          lastLoggedDate,
          streakFreezeCount: 1,
          streakFreezeDates: [],
        });
      } else {
        user.currentStreak = currentStreak;
        user.longestStreak = longestStreak;
        user.lastLoggedDate = lastLoggedDate;
        user.streakFreezeCount = user.streakFreezeCount ?? 1;
      }

      await user.save();
      console.log(`  ${username}: currentStreak=${currentStreak}, longestStreak=${longestStreak}`);
    }

    console.log('Streak recalculation complete!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

recalculateStreaks();
