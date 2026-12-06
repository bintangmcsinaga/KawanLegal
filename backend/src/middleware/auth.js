const User = require('../models/User');
const { verifyAccessToken } = require('../utils/tokens');

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Autentikasi diperlukan.' });
    }
    const token = authHeader.slice(7);
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub).select('-passwordHash -refreshTokenHash');
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Akun tidak ditemukan atau tidak aktif.' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Token tidak valid atau telah kedaluwarsa.' });
  }
}

async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  try {
    const decoded = verifyAccessToken(authHeader.slice(7));
    const user = await User.findById(decoded.sub).select('-passwordHash -refreshTokenHash');
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // ignore invalid optional token
  }
  next();
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Autentikasi diperlukan.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Anda tidak memiliki hak akses untuk tindakan ini.' });
    }
    next();
  };
}

module.exports = { authenticate, optionalAuth, authorize };
