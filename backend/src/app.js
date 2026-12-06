const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const path = require('path');

const env = require('./config/env');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth.routes');
const lawyerRoutes = require('./routes/lawyers.routes');
const serviceRoutes = require('./routes/services.routes');
const consultationRoutes = require('./routes/consultations.routes');
const bookingRoutes = require('./routes/bookings.routes');
const transactionRoutes = require('./routes/transactions.routes');
const documentRoutes = require('./routes/documents.routes');
const cmsRoutes = require('./routes/cms.routes');
const reviewRoutes = require('./routes/reviews.routes');
const notificationRoutes = require('./routes/notifications.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: [env.frontendUrl, 'http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

// API rate limiting (Security req #7)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Terlalu banyak permintaan. Silakan coba lagi beberapa saat.' },
});
app.use('/api', apiLimiter);

// Serve ONLY public uploads statically; private uploads are strictly served via signed URL endpoint
app.use('/uploads/public', express.static(path.join(__dirname, '../uploads/public')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'kawan-legal-api', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/lawyers', lawyerRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/cms', cmsRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan.' });
});

app.use(errorHandler);

module.exports = app;
