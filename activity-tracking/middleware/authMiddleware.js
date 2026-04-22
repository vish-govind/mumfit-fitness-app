// Middleware to identify authenticated user from request
// Extracts username from query parameter or header
// Frontend passes username in the request (can be from session storage)

const authMiddleware = (req, res, next) => {
  // Get username from query params or headers
  // In a real app, this would verify a JWT token or session
  const username = req.query.username || req.headers['x-username'] || req.body.username;

  if (!username) {
    return res.status(401).json({ error: 'User not authenticated. Please provide username.' });
  }

  // Attach username to request object for use in routes
  req.user = { username };
  next();
};

module.exports = authMiddleware;
