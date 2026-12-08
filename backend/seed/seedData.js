const bcrypt = require('bcrypt');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');

/**
 * Seeds initial hubs (4 hubs, 1 non-operational) and one delivery agent if missing.
 * Safe to run on server startup as well as via `npm run seed`.
 */
async function ensureSeedData() {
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
  }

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
    console.log(`[SEED] Created agent user (${agentEmail} / ${agentPasswordPlain})`);
  }

  const adminEmail = 'admin@swiftparcel.in';
  const adminPasswordPlain = 'Admin@123';
  const existingAdmin = await Customer.findOne({ email: adminEmail });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(adminPasswordPlain, 10);
    await Customer.create({
      name: 'System Admin',
      email: adminEmail,
      password: hashedPassword,
      phone: '9999999999',
      role: 'admin',
    });
    console.log(`[SEED] Created admin user (${adminEmail} / ${adminPasswordPlain})`);
  }
}

module.exports = ensureSeedData;
