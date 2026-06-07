const User = require('../models/user.model');
const profileValidationService = require('./profileValidationService');
const { createError } = require('../utils/errorHandler');

function normalizeAuthContext(authContext = {}) {
  return {
    userId: String(authContext.userId || '').trim(),
    username: String(authContext.username || '').trim(),
  };
}

function buildUserLookup(authContext = {}) {
  const { userId, username } = normalizeAuthContext(authContext);
  if (userId && username) {
    return { $or: [{ authUserId: userId }, { username }] };
  }
  if (userId) {
    return { authUserId: userId };
  }
  if (username) {
    return { username };
  }
  throw createError('Authenticated user not found', 401);
}

function createDefaultUser(authContext = {}) {
  const { userId, username } = normalizeAuthContext(authContext);
  return new User({
    authUserId: userId || undefined,
    username: username || userId,
    firstName: '',
    lastName: '',
    email: '',
    bio: '',
    age: null,
    height: null,
    weight: null,
    current_streak: 0,
    best_streak: 0,
  });
}

async function findOneUser(lookup) {
  const query = User.findOne(lookup);
  if (query !== null && query !== undefined && typeof query.exec === 'function') {
    return query.exec();
  }

  return query;
}

function toProfileDto(user) {
  if (!user) {
    return null;
  }

  return {
    id: String(user._id),
    username: user.username || '',
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    email: user.email || '',
    bio: user.bio || '',
    age: user.age ?? null,
    height: user.height ?? null,
    weight: user.weight ?? null,
    gender: user.gender ?? null,
    activityLevel: user.activityLevel ?? null,
    pregnant: user.pregnant ?? false,
    breastFeeding: user.breastFeeding ?? false,
    currentStreak: Number(user.current_streak ?? user.currentStreak ?? 0) || 0,
    bestStreak: Number(user.best_streak ?? user.bestStreak ?? 0) || 0,
  };
}

async function getOrCreateProfile(authContext = {}) {
  const lookup = buildUserLookup(authContext);
  let user = await findOneUser(lookup);

  if (!user) {
    user = createDefaultUser(authContext);
    await user.save();
    return user;
  }

  const { userId, username } = normalizeAuthContext(authContext);
  let needsSave = false;

  if (userId && !user.authUserId) {
    user.authUserId = userId;
    needsSave = true;
  }

  if (!user.username && username) {
    user.username = username;
    needsSave = true;
  }

  if (needsSave) {
    await user.save();
  }

  return user;
}

async function getProfile(authContext = {}) {
  const user = await getOrCreateProfile(authContext);
  return toProfileDto(user);
}

async function updateProfile(authContext = {}, profileDto = {}) {
  const user = await getOrCreateProfile(authContext);
  const normalizedPayload = profileValidationService.normalizeProfilePayload(profileDto);
  // Validate only the fields being changed, not a merge with the stored profile.
  // Merging re-introduces unset required fields (email/name aren't collected at
  // signup), which made every partial update — e.g. editing just age — fail with
  // "Email is required". The full identity form still submits those fields, so
  // they remain validated when actually provided.
  const validationError = profileValidationService.validateProfilePayload(normalizedPayload);

  if (validationError) {
    const err = createError(validationError.message, 400);
    err.field = validationError.field;
    throw err;
  }

  Object.assign(user, normalizedPayload);

  if (typeof user.save !== 'function') {
    return toProfileDto(user);
  }

  const savedUser = await user.save();
  return toProfileDto(savedUser);
}

async function getStreakSummary(authContext = {}) {
  const user = await getOrCreateProfile(authContext);
  return {
    currentStreak: Number(user.current_streak ?? user.currentStreak ?? 0) || 0,
    bestStreak: Number(user.best_streak ?? user.bestStreak ?? 0) || 0,
  };
}

async function updateStreakSummary(authContext = {}, streakSummary = {}) {
  const user = await getOrCreateProfile(authContext);
  user.current_streak = Number(streakSummary.currentStreak) || 0;
  user.best_streak = Number(streakSummary.bestStreak) || 0;
  const savedUser = await user.save();
  return getStreakSummary({ userId: savedUser.authUserId, username: savedUser.username });
}

module.exports = {
  getProfile,
  updateProfile,
  getStreakSummary,
  updateStreakSummary,
  getOrCreateProfile,
  toProfileDto,
};