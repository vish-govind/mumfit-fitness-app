const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const config = require('./config.json');
const { errorHandlerMiddleware } = require('./utils/errorHandler');
require('dotenv').config();

const app = express();
app.disable('x-powered-by');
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
const isProduction = process.env.NODE_ENV === 'production';

const allowedOrigins = new Set((
  process.env.CORS_ORIGINS
  || 'http://localhost,http://localhost:80,http://localhost:3000,http://localhost:3001,http://127.0.0.1,http://127.0.0.1:80,http://127.0.0.1:3000,http://127.0.0.1:3001'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean));

// In development, Create-React-App may bump its port (3000 -> 3001 -> ...) when
// another process holds the port, so allow any localhost / 127.0.0.1 origin when
// not in production. Production stays restricted to the explicit allowlist.
const isLocalhostOrigin = (origin) =>
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin) || (!isProduction && isLocalhostOrigin(origin))) {
        callback(null, true);
        return;
      }

      callback(new Error('CORS origin not allowed'));
    },
    methods: ['GET', 'HEAD', 'POST', 'OPTIONS', 'PUT', 'PATCH', 'DELETE'],
  })
);
app.use(express.json());
// Use app.all to explicitly declare that this logging middleware handles all HTTP methods.
app.all('*', (_req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    log('info', 'http_request', {
      method: _req.method,
      path: _req.originalUrl,
      origin: _req.headers.origin || null,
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
  .catch(() => log('error', 'mongodb_connection_error'));

const connection = mongoose.connection;

// Event listener for MongoDB connection errors
connection.on('error', () => {
  log('error', 'mongodb_connection_error');
});

// Routes
const exercisesRouter = require('./routes/exercises');
const usersRouter = require('./routes/users');
const profileRouter = require('./routes/profile');
const statisticsRouter = require('./routes/statistics');
app.use('/exercises', exercisesRouter);
app.use('/users', usersRouter);
app.use('/profile', profileRouter);
const waterRouter = require('./routes/water');
app.use('/water', waterRouter);
const streakRouter = require('./routes/streak');
app.use('/streak', streakRouter);
app.use('/statistics', statisticsRouter);

// Unified error handling middleware
app.use(errorHandlerMiddleware);

// Start the server only when run directly (avoid listening during tests)
if (require.main === module) {
  app.listen(port, () => {
    log('info', 'server_started', { port });
  });
}

module.exports = app;