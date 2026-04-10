const express = require('express');
const router = express.Router();
const User = require('../models/user.model');
const authMiddleware = require('../middleware/authMiddleware');

// Apply auth middleware to all profile routes
router.use(authMiddleware);

// GET /profile - Get current authenticated user's profile
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .select('username firstName lastName email bio');

    if (!user) return res.status(404).json({ error: 'User profile not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /profile - Update current authenticated user's profile
router.post('/', async (req, res) => {
  try {
    const allowedFields = ['firstName', 'lastName', 'email', 'bio'];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const updatedUser = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('username firstName lastName email bio');

    if (!updatedUser) return res.status(404).json({ error: 'User profile not found' });
    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;
