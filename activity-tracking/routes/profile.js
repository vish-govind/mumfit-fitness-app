const express = require('express');
const router = express.Router();
const User = require('../models/user.model');
const authMiddleware = require('../middleware/authMiddleware');

// Apply auth middleware to all profile routes
router.use(authMiddleware);

async function findProfileForAuthenticatedUser(req) {
  let user = await User.findOne({ authUserId: req.user.userId });

  if (!user && req.user.username) {
    user = await User.findOne({ username: req.user.username });
  }

  if (!user) {
    user = await User.create({
      authUserId: req.user.userId,
      username: req.user.username || req.user.userId,
      firstName: '',
      lastName: '',
      email: '',
      bio: ''
    });
  } else if (!user.authUserId) {
    user.authUserId = req.user.userId;
    if (!user.username && req.user.username) {
      user.username = req.user.username;
    }
    await user.save();
  }

  return user;
}

// GET /profile - Get current authenticated user's profile
router.get('/', async (req, res) => {
  try {
    const user = await findProfileForAuthenticatedUser(req);
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /profile - Update current authenticated user's profile
router.post('/', async (req, res) => {
  try {
    const updatedUser = await User.findOneAndUpdate(
      { $or: [{ authUserId: req.user.userId }, { username: req.user.username }] },
      {
        $set: {
          authUserId: req.user.userId,
          username: req.user.username || req.user.userId,
          firstName: req.body.firstName ?? '',
          lastName: req.body.lastName ?? '',
          email: req.body.email ?? '',
          bio: req.body.bio ?? ''
        }
      },
      { new: true, upsert: true, runValidators: true }
    );
    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Keep legacy route for backwards compatibility
router.get('/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:userId', async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.userId,
      req.body,
      { new: true }
    );
    if (!updatedUser) return res.status(404).json({ error: 'User not found' });
    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
