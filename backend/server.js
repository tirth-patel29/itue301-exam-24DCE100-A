require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const ensureSeedData = require('./seed/seedData');

// Register event listeners once at server startup
require('./listeners/notificationListener');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    await ensureSeedData();
    app.listen(PORT, () => {
      console.log(`[SERVER] SwiftParcel API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[SERVER] Failed to start:', err.message);
    process.exit(1);
  }
}

startServer();
