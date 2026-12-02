const express = require('express');
const db = require('../config/db');
const { sendSuccess, sendError } = require('../utils/response');

const authRoutes = require('./authRoutes');
const adminRoutes = require('./adminRoutes');
const storeRoutes = require('./storeRoutes');
const userRoutes = require('./userRoutes');
const ownerRoutes = require('./ownerRoutes');

const router = express.Router();

router.get('/health', async (_req, res) => {
  try {
    await db.checkConnection();
    return sendSuccess(res, {
      statusCode: 200,
      message: 'StorePulse API is healthy',
      data: {
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    });
  } catch {
    return sendError(res, {
      statusCode: 503,
      message: 'Database connection unavailable',
      errors: [],
    });
  }
});

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/stores', storeRoutes);
router.use('/users', userRoutes);
router.use('/owner', ownerRoutes);

module.exports = router;
