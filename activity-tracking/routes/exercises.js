const express = require('express');
const router = express.Router();
const exerciseService = require('../services/exercise.service');
const { sendError, asyncHandler } = require('../utils/errorHandler');

// keep compatibility: existing routes for listing and CRUD
const Exercise = require('../models/exercise.model');

// GET /exercise/history?username=&from=&to=
router.get('/history', asyncHandler(async (req, res) => {
  try {
    const { username, from, to } = req.query;
    const docs = await exerciseService.getHistory({ username, from, to });
    res.json(docs);
  } catch (err) {
    sendError(res, err.message, err.status || 500);
  }
}));

// GET /exercise/weekly?username=&start=&end=
router.get('/weekly', asyncHandler(async (req, res) => {
  try {
    const { username, start, end } = req.query;
    const payload = await exerciseService.getWeeklyJournal({ username, start, end });
    res.json(payload);
  } catch (err) {
    sendError(res, err.message, err.status || 500);
  }
}));

// POST /exercise/log
router.post('/log', asyncHandler(async (req, res) => {
  try {
    const payload = req.body;
    const doc = await exerciseService.logExercise(payload);
    res.status(201).json({ message: 'Exercise logged', exercise: doc });
  } catch (err) {
    sendError(res, err.message, err.status || 500);
  }
}));

// GET: Retrieve all exercises
router.get('/', asyncHandler(async (req, res) => {
  const exercises = await Exercise.find();
  res.json(exercises);
}));

// legacy endpoints preserved
router.post('/add', asyncHandler(async (req, res) => {
  const newExercise = new Exercise(req.body);
  await newExercise.save();
  res.status(201).json({ message: 'Exercise added!', exercise: newExercise });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const exercise = await Exercise.findById(req.params.id);
  if (!exercise) {
    return sendError(res, 'Exercise not found', 404);
  }
  res.json(exercise);
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const deletedExercise = await Exercise.findByIdAndDelete(req.params.id);
  if (!deletedExercise) {
    return sendError(res, 'Exercise not found', 404);
  }
  res.json({ message: 'Exercise deleted.' });
}));

router.put('/update/:id', asyncHandler(async (req, res) => {
  const exercise = await Exercise.findById(req.params.id);
  if (!exercise) {
    return sendError(res, 'Exercise not found', 404);
  }
  Object.assign(exercise, req.body);
  await exercise.save();
  res.json({ message: 'Exercise updated!', exercise });
}));

module.exports = router;