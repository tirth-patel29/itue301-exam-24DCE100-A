require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');

async function seed() {
  try {
    await connectDB();

    // Seed at least 3 hubs, with one marked isOperational: false
    const existingHubs = await Hub.countDocuments();
    if (existingHubs === 0) {
      await Hub.insertMany([
        {
          name: 'Ahmedabad Central Hub',
          city: 'Ahmedabad',
          pincode: '380001',
          isOperational: true,
        },
        {
          name: 'Surat Express Hub',
          city: 'Surat',
          pincode: '395003',
          isOperational: true,
        },
        {
          name: 'Vadodara North Hub',
          city: 'Vadodara',
          pincode: '390002',
          isOperational: true,
        },
        {
          name: 'Rajkot Maintenance Hub',
          city: 'Rajkot',
          pincode: '360001',
          isOperational: false,
        },
      ]);
      console.log('[SEED] Inserted 4 hubs (1 non-operational)');
    } else {
      console.log(`[SEED] Hubs already exist (${existingHubs}), skipping hub seed`);
    }

    // Seed one delivery agent account
    const agentEmail = 'agent@swiftparcel.in';
    const agentPasswordPlain = 'Agent@123';
    const existingAgent = await Customer.findOne({ email: agentEmail });

    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash(agentPasswordPlain, 10);
      await Customer.create({
        name: 'Ravi Patel (Agent)',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log('[SEED] Created agent user');
    } else {
      console.log('[SEED] Agent user already exists');
    }

    console.log('--- Seeded Agent Credentials ---');
    console.log(`Email: ${agentEmail}`);
    console.log(`Password: ${agentPasswordPlain}`);
    console.log('--------------------------------');
  } catch (err) {
    console.error('[SEED] Error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
