const express = require('express');
const router = express.Router();
const dns = require('dns').promises;
const User = require('../models/user.model');
const authMiddleware = require('../middleware/authMiddleware');

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com', 'guerrillamail.com', 'trashmail.com', 'tempmail.com',
  'throwam.com', 'yopmail.com', 'sharklasers.com', 'guerrillamailblock.com',
  'grr.la', 'guerrillamail.info', 'guerrillamail.biz', 'guerrillamail.de',
  'guerrillamail.net', 'guerrillamail.org', 'spam4.me', 'dispostable.com',
  'maildrop.cc', 'mailnull.com', 'spamgourmet.com', 'trashmail.at',
  'trashmail.io', 'trashmail.me', 'discard.email', 'fakeinbox.com',
  'mailnesia.com', 'spamgourmet.net', 'spamgourmet.org', 'mytrashmail.com',
  'throwam.com', 'temp-mail.org', 'tempinbox.com', 'mailtemp.net',
]);

async function validateEmailDomain(email) {
  const domain = email.split('@')[1];
  if (!domain) return { valid: false, reason: 'Invalid email format.' };

  if (DISPOSABLE_DOMAINS.has(domain.toLowerCase())) {
    return { valid: false, reason: 'Disposable email addresses are not allowed.' };
  }

  try {
    const records = await dns.resolveMx(domain);
    if (!records || records.length === 0) {
      return { valid: false, reason: `The domain "${domain}" cannot receive email. Please use a valid email address.` };
    }
  } catch {
    return { valid: false, reason: `The domain "${domain}" does not appear to be valid. Please check your email address.` };
  }

  return { valid: true };
}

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
    const email = (req.body.email ?? '').trim();
    if (email) {
      const { valid, reason } = await validateEmailDomain(email);
      if (!valid) return res.status(422).json({ message: reason });
    }

    const updatedUser = await User.findOneAndUpdate(
      { $or: [{ authUserId: req.user.userId }, { username: req.user.username }] },
      {
        $set: {
          authUserId: req.user.userId,
          username: req.user.username || req.user.userId,
          firstName: req.body.firstName ?? '',
          lastName: req.body.lastName ?? '',
          email: email,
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
