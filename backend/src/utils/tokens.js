const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const env = require('../config/env');

function signAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role, email: user.email },
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessExpires }
  );
}

function signRefreshToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role, type: 'refresh' },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpires }
  );
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtAccessSecret);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwtRefreshSecret);
}

function signFileDownloadToken(docId, userId, expiresInSeconds = 300) {
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const payload = `${docId}:${userId}:${exp}`;
  const sig = crypto
    .createHmac('sha256', env.fileSignSecret)
    .update(payload)
    .digest('hex');
  return { exp, sig };
}

function verifyFileDownloadToken(docId, userId, exp, sig) {
  const now = Math.floor(Date.now() / 1000);
  if (!exp || !sig || Number(exp) < now) return false;
  const payload = `${docId}:${userId}:${exp}`;
  const expected = crypto
    .createHmac('sha256', env.fileSignSecret)
    .update(payload)
    .digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  signFileDownloadToken,
  verifyFileDownloadToken,
};
