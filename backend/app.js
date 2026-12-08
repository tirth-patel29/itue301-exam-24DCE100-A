const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// 1. CORS & global request logger
app.use(cors());
app.use(requestLogger);

// 2. JSON body parser
app.use(express.json());

// 3. API v1 routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);
app.use('/api/v1/admin', adminRoutes);

// 4. 404 handler for unmatched routes
app.use(notFound);

// 5. Global error handler (must be registered last)
app.use(errorHandler);

module.exports = app;
