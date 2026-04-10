// Middleware to identify authenticated user from request
// Extracts username from query parameter or header
// Frontend passes username in the request (can be from session storage)

const authMiddleware = (req, res, next) => {
  // Get username from query params or headers
  // In a real app, this would verify a JWT token or session
  const userId = req.query.userId || req.headers['x-user-id'] || req.body.userId;
  if (!userId) {
    return res.status(401).json({ error: 'User not authenticated. Please provide user ID.' });
  }

  // Attach userId to request object for use in routes
  req.user = { userId };
  next();
};

module.exports = authMiddleware;
