const express = require('express');
const router = express.Router();
const waterService = require('../services/water.service');

// POST /water/log
router.post('/log', async (req, res) => {
  try {
    const entry = await waterService.logWater(req.body);
    res.status(201).json({ message: 'Water logged', entry });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// GET /water/today?username=
router.get('/today', async (req, res) => {
  try {
    const { username } = req.query;
    const summary = await waterService.getTodayTotal({ username });
    res.json(summary);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

module.exports = router;
