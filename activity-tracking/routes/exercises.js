const express = require('express');
const router = express.Router();
const exerciseService = require('../services/exercise.service');
const { sendError, asyncHandler } = require('../utils/errorHandler');
const authMiddleware = require('../middleware/authMiddleware');

// keep compatibility: existing routes for listing and CRUD
const Exercise = require('../models/exercise.model');

// Apply authentication middleware to all exercise routes
router.use(authMiddleware);

// GET /exercise/history?from=&to=
// Now uses authenticated user from req.user.username instead of query param
router.get('/history', asyncHandler(async (req, res) => {
  try {
    const { from, to } = req.query;
    const docs = await exerciseService.getHistory({ userId: req.user.userId, username: req.user.username }, from, to);
    res.json(docs);
  } catch (err) {
    sendError(res, err.message, err.status || 500);
  }
}));

// GET /exercise/weekly?start=&end=
// Now uses authenticated user from req.user.username instead of query param
router.get('/weekly', asyncHandler(async (req, res) => {
  try {
    const { start, end } = req.query;
    const payload = await exerciseService.getWeeklyJournal({ userId: req.user.userId, username: req.user.username }, start, end);
    res.json(payload);
  } catch (err) {
    sendError(res, err.message, err.status || 500);
  }
}));

// POST /exercise/log
// Now uses authenticated user from req.user.username instead of payload
router.post('/log', asyncHandler(async (req, res) => {
  try {
    const payload = req.body;
    // Inject authenticated username into payload
    payload.authUserId = req.user.userId;
    payload.username = req.user.username;
    const doc = await exerciseService.logExercise(payload);
    res.status(201).json({ message: 'Exercise logged', exercise: doc });
  } catch (err) {
    sendError(res, err.message, err.status || 500);
  }
}));

// GET: Retrieve all exercises for authenticated user only
router.get('/', asyncHandler(async (req, res) => {
  const exercises = await Exercise.find({
    $or: [{ authUserId: req.user.userId }, { username: req.user.username }],
  });
  res.json(exercises);
}));

// legacy endpoints preserved
router.post('/add', asyncHandler(async (req, res) => {
  // Extract only allowed fields from req.body
  const {
    exerciseType,
    date,
    duration,
    sets,
    reps,
    calories,
    sessionId,
    description,
    mood,
    withBaby,
  } = req.body;

  // Build exercise object with only permitted fields
  const newExercise = new Exercise({
    exerciseType,
    date,
    duration,
    sets,
    reps,
    calories,
    sessionId,
    description,
    mood,
    withBaby,
    // Inject authenticated username and userId
    authUserId: req.user.userId,
    username: req.user.username,
  });
  await newExercise.save();
  res.status(201).json({ message: 'Exercise added!', exercise: newExercise });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const exercise = await exerciseService.getExerciseById({ userId: req.user.userId, username: req.user.username }, req.params.id);
  if (!exercise) {
    return sendError(res, 'Exercise not found', 404);
  }
  res.json(exercise);
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await exerciseService.deleteExercise({ userId: req.user.userId, username: req.user.username }, req.params.id);
  res.json({ message: 'Exercise deleted.' });
}));

router.put('/update/:id', asyncHandler(async (req, res) => {
  const exercise = await exerciseService.updateExercise({ userId: req.user.userId, username: req.user.username }, req.params.id, req.body);
  res.json({ message: 'Exercise updated!', exercise });
}));

module.exports = router;