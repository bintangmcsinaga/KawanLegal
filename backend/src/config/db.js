const mongoose = require('mongoose');
const env = require('./env');

async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongodbUri);
  console.log(`[DB] Connected to MongoDB: ${env.mongodbUri}`);
}

module.exports = connectDB;
