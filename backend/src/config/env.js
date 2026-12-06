require('dotenv').config();

module.exports = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/kawan_legal',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev_access_secret_kawan_legal',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret_kawan_legal',
  jwtAccessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
  jwtRefreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d',
  fileSignSecret: process.env.FILE_SIGN_SECRET || 'dev_file_sign_secret_kawan_legal',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  platformFeePercent: Number(process.env.PLATFORM_FEE_PERCENT) || 5,
};
