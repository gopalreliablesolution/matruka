const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Short-lived user cache (30s TTL) to avoid a MongoDB Atlas round-trip on every admin request
const userCache = new Map();
const USER_CACHE_TTL_MS = 30000;

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.matruka_token) {
    token = req.cookies.matruka_token;
  }

  if (!token) {
    return res.status(401).json({ success: false, error: 'Not authorized to access this route. Token missing.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'matruka_jwt_secret_key_surat_2026_women_healthcare');
    const cached = userCache.get(decoded.id);
    let user;
    if (cached && Date.now() - cached.ts < USER_CACHE_TTL_MS) {
      user = cached.user;
    } else {
      user = await User.findById(decoded.id).select('-passwordHash').lean();
      if (user) {
        userCache.set(decoded.id, { user, ts: Date.now() });
      }
    }

    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, error: 'User account inactive or not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `User role '${req.user?.role}' is not authorized to perform this operation`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };

