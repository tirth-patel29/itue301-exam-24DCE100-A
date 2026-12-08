const dns = require('dns');
const mongoose = require('mongoose');

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 * Uses public DNS resolvers for mongodb+srv:// URIs to avoid local SRV lookup issues on Windows.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  if (uri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  await mongoose.connect(uri);
  console.log(`[DB] Connected to MongoDB: ${mongoose.connection.name}`);
}

module.exports = connectDB;
