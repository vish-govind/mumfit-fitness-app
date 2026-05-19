const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const config = require('./config.json');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5300;
const mongoUri = process.env.MONGODB_URI || config.mongoUri || 'mongodb://localhost:27017/mla-fitnessapp';

const LOG_SAFE_CHARS_REGEX = /[^\w./:@-]/g;
const LOG_MAX_STRING_LEN = 200;

function sanitizeLogValue(value) {
  if (typeof value === 'string') {
    return value.replace(LOG_SAFE_CHARS_REGEX, '_').slice(0, LOG_MAX_STRING_LEN);
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeLogValue(item));
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, sanitizeLogValue(item)])
    );
  }
  return value;
}

function log(level, message, meta = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level: sanitizeLogValue(level),
    service: 'activity-tracking',
    message: sanitizeLogValue(message),
    ...sanitizeLogValue(meta),
  };

  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
    return;
  }
  console.log(line);
}

// Middleware setup
app.use(cors());
app.use(express.json());
// Use app.all to explicitly declare that this logging middleware handles all HTTP methods.
app.all('*', (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    log('info', 'http_request', {
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      duration_ms: Date.now() - start,
    });
  });
  next();
});

// MongoDB connection
mongoose
  .connect(mongoUri, { useNewUrlParser: true })
  .then(() => log('info', 'mongodb_connected'))
  .catch((error) => log('error', 'mongodb_connection_error', { error: error.message }));

const connection = mongoose.connection;

// Event listener for MongoDB connection errors
connection.on('error', (error) => {
  log('error', 'mongodb_connection_error', { error: error.message });
});

// Routes
const exercisesRouter = require('./routes/exercises');
const usersRouter = require('./routes/users');
const profileRouter = require('./routes/profile');
app.use('/exercises', exercisesRouter);
app.use('/users', usersRouter);
app.use('/profile', profileRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  log('error', 'unhandled_error', {
    method: req.method,
    path: req.originalUrl,
    error: err.message,
    stack: err.stack,
  });
  res.status(500).send('Something went wrong!');
});

// Start the server
app.listen(port, () => {
  log('info', 'server_started', { port });
});

module.exports = app;  