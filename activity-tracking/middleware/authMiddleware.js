const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
  }

  const token = authHeader.split(' ')[1];
  const isProduction = process.env.NODE_ENV === 'production';
  const jwtSecret = process.env.JWT_SECRET || 'local_dev_jwt_secret_change_me_1234567890';

  if (isProduction && !process.env.JWT_SECRET) {
    return res.status(500).json({ error: 'JWT secret not configured.' });
  }

  return jwt.verify(token, jwtSecret, (error, decoded) => {
    if (error || !decoded) {
      return res.status(401).json({ error: 'Invalid or expired token.' });
    }

    req.user = { userId: decoded.sub, username: decoded.username || null };
    return next();
  });
};

module.exports = authMiddleware;
