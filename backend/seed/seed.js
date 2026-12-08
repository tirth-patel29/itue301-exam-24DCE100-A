require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const ensureSeedData = require('./seedData');

async function seed() {
  try {
    await connectDB();
    await ensureSeedData();
    console.log('--- Seeded Agent Credentials ---');
    console.log('Email: agent@swiftparcel.in');
    console.log('Password: Agent@123');
    console.log('--------------------------------');
  } catch (err) {
    console.error('[SEED] Error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
