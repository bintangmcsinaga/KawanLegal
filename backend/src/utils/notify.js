const Notification = require('../models/Notification');
const User = require('../models/User');

async function createNotification({ userId, type, title, message, link = '' }) {
  try {
    if (!userId) return null;
    const notif = await Notification.create({
      user: userId,
      type,
      title,
      message,
      link,
    });
    // Email notification stub (ready for SMTP/provider)
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[Notify][In-App+EmailStub] -> user=${userId} | ${title}: ${message}`);
    }
    return notif;
  } catch (err) {
    console.error('[Notify Error]', err.message);
    return null;
  }
}

async function notifyAdmins({ type, title, message, link = '' }) {
  try {
    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    await Promise.all(
      admins.map((a) => createNotification({ userId: a._id, type, title, message, link }))
    );
  } catch (err) {
    console.error('[NotifyAdmins Error]', err.message);
  }
}

module.exports = { createNotification, notifyAdmins };
