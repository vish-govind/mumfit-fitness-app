const mongoose = require('mongoose');
const { Schema } = mongoose;

const exerciseSchema = new Schema(
  {
    authUserId: { type: String, required: false, index: true },
    username: { type: String, required: true },
    exerciseType: {
      type: String,
      required: true,
      enum: ['walking', 'mat_pilates', 'pelvic_floor', 'stretching', 'yoga', 'other']
    },
    description: { type: String, required: false },
    duration: { 
        type: Number, 
        required: true,
        validate: {
            validator: Number.isInteger,
            message: 'Duration should be an integer.'
        },
        min: [1, 'Duration should be positive.']
    },
    sets: { type: Number, required: false, min: 0 },
    reps: { type: Number, required: false, min: 0 },
    calories: { type: Number, required: false, min: 0 },
    sessionId: { type: String, required: false },
    date: { type: Date, required: true },
    mood: {
      type: String,
      required: false,
      enum: ['energized', 'good', 'tired', 'tired_but_did_it', 'pushing', 'pushing_through']
    },
    withBaby: {
      type: Boolean,
      default: false
    },
  },
  { timestamps: true }
);

const Exercise = mongoose.model('Exercise', exerciseSchema);

module.exports = Exercise;
