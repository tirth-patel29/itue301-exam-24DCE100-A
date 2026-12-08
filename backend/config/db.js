const mongoose = require('mongoose');

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 * Exits the process if the initial connection fails so errors are obvious at startup.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  await mongoose.connect(uri);
  console.log(`[DB] Connected to MongoDB: ${mongoose.connection.name}`);
}

module.exports = connectDB;
