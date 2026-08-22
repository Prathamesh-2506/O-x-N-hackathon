const authService = require('../services/authService');

async function authenticateUser(req, res, next) {
  try {
    const token = req.cookies.sid;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. No session cookie found.'
      });
    }

    const sessionData = await authService.verifySession(token);
    if (!sessionData) {
      // Clear invalid cookie
      res.clearCookie('sid');
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session.'
      });
    }

    // Attach user and employee to the request
    req.user = sessionData.user;
    req.employee = sessionData.employee;
    next();
  } catch (error) {
    console.error('Authentication middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during authentication.'
    });
  }
}

function authorizeRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. Access restricted to roles: [${roles.join(', ')}].`
      });
    }

    next();
  };
}

module.exports = {
  authenticateUser,
  authorizeRole
};
