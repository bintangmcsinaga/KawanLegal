const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Lawyer = require('../models/Lawyer');
const LawyerSchedule = require('../models/LawyerSchedule');
const { authenticate } = require('../middleware/auth');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('../utils/tokens');
const { notifyAdmins } = require('../utils/notify');

const router = express.Router();

function slugify(text) {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') +
    '-' +
    Math.random().toString(36).slice(2, 6)
  );
}

router.post('/register', async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role = 'customer',
      phone = '',
      city = '',
      professionalTitle,
      organization,
      practiceLocation,
      experienceYears,
      privacyAccepted,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan kata sandi wajib diisi.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Kata sandi minimal 6 karakter.' });
    }
    if (!['customer', 'lawyer'].includes(role)) {
      return res.status(400).json({ message: 'Role pendaftaran tidak valid.' });
    }
    if (privacyAccepted === false) {
      return res
        .status(400)
        .json({ message: 'Anda harus menyetujui Kebijakan Privasi dan pemrosesan data.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
      phone,
      city,
      privacyConsentAt: new Date(),
    });

    let lawyerProfile = null;
    if (role === 'lawyer') {
      lawyerProfile = await Lawyer.create({
        user: user._id,
        slug: slugify(name),
        fullName: name.trim(),
        professionalTitle: professionalTitle || 'S.H., Advokat',
        organization: organization || 'PERADI',
        practiceLocation: practiceLocation || city || 'Jakarta',
        experienceYears: Number(experienceYears) || 1,
        verificationStatus: 'pending',
        isPublished: false,
      });
      await LawyerSchedule.create({ lawyer: lawyerProfile._id });
      await notifyAdmins({
        type: 'lawyer_registration',
        title: 'Pendaftaran Pengacara Baru',
        message: `${user.name} mendaftar sebagai pengacara dan menunggu verifikasi dokumen.`,
        link: '/admin/lawyers',
      });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await user.save();

    res.status(201).json({
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        city: user.city,
        avatarUrl: user.avatarUrl,
      },
      lawyer: lawyerProfile,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan kata sandi wajib diisi.' });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: 'Email atau kata sandi salah.' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Akun Anda sedang dinonaktifkan. Hubungi admin.' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Email atau kata sandi salah.' });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await user.save();

    let lawyer = null;
    if (user.role === 'lawyer') {
      lawyer = await Lawyer.findOne({ user: user._id });
    }

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        city: user.city,
        address: user.address,
        avatarUrl: user.avatarUrl,
      },
      lawyer,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token diperlukan.' });
    }
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      return res.status(401).json({ message: 'Refresh token tidak valid atau kedaluwarsa.' });
    }
    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive || !user.refreshTokenHash) {
      return res.status(401).json({ message: 'Sesi tidak valid.' });
    }
    const matches = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!matches) {
      return res.status(401).json({ message: 'Refresh token tidak cocok.' });
    }

    const newAccessToken = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user);
    user.refreshTokenHash = await bcrypt.hash(newRefreshToken, 10);
    await user.save();

    res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', authenticate, async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { refreshTokenHash: null });
    res.json({ message: 'Berhasil keluar.' });
  } catch (err) {
    next(err);
  }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    let lawyer = null;
    if (req.user.role === 'lawyer') {
      lawyer = await Lawyer.findOne({ user: req.user._id }).populate('specializations');
    }
    res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        phone: req.user.phone,
        city: req.user.city,
        address: req.user.address,
        avatarUrl: req.user.avatarUrl,
      },
      lawyer,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/me', authenticate, async (req, res, next) => {
  try {
    const { name, phone, city, address, avatarUrl } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      {
        ...(name && { name: name.trim() }),
        ...(phone !== undefined && { phone }),
        ...(city !== undefined && { city }),
        ...(address !== undefined && { address }),
        ...(avatarUrl !== undefined && { avatarUrl }),
      },
      { new: true }
    ).select('-passwordHash -refreshTokenHash');

    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
});

router.put('/change-password', authenticate, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Kata sandi baru minimal 6 karakter.' });
    }
    const user = await User.findById(req.user._id);
    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) {
      return res.status(400).json({ message: 'Kata sandi saat ini tidak sesuai.' });
    }
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Kata sandi berhasil diperbarui.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
