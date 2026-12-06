const AdminLog = require('../models/AdminLog');

async function logAdminAction(req, action, targetType = '', targetId = '', details = {}) {
  try {
    if (!req.user) return;
    await AdminLog.create({
      admin: req.user._id,
      action,
      targetType,
      targetId: targetId ? String(targetId) : '',
      details,
      ipAddress: req.ip || req.connection?.remoteAddress || '',
    });
  } catch (err) {
    console.error('[AuditLog Error]', err.message);
  }
}

module.exports = { logAdminAction };
