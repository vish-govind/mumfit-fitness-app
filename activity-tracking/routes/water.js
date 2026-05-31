const express = require('express');
const router = express.Router();
const waterService = require('../services/waterIntakeService');
const authMiddleware = require('../middleware/authMiddleware');
const { asyncHandler } = require('../utils/errorHandler');

// Apply authentication middleware to all water routes
router.use(authMiddleware);

router.post('/increment', asyncHandler(async (req, res) => {
  const entry = await waterService.increment({
    userId: req.user.userId,
    username: req.user.username,
  });
  res.status(200).json(entry);
}));

router.post('/decrement', asyncHandler(async (req, res) => {
  const entry = await waterService.decrement({
    userId: req.user.userId,
    username: req.user.username,
  });
  res.status(200).json(entry);
}));

router.post('/log', asyncHandler(async (req, res) => {
  const entry = await waterService.logWater({
    authContext: { userId: req.user.userId, username: req.user.username },
    ml: req.body?.ml,
    date: req.body?.date,
  });
  res.status(201).json({ message: 'Water logged', entry });
}));

router.get('/today', asyncHandler(async (req, res) => {
  const summary = await waterService.getToday({
    userId: req.user.userId,
    username: req.user.username,
  });
  res.json(summary);
}));

module.exports = router;
