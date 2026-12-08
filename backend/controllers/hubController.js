const NodeCache = require('node-cache');
const Hub = require('../models/Hub');

// In-memory cache with 60-second TTL for frequently read hub list
const hubCache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'hubs:all';

/**
 * GET /api/v1/hubs
 * Returns all hubs, served from node-cache when available (X-Cache: HIT / MISS).
 */
async function getHubs(req, res, next) {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ city: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/v1/hubs/:id
 * Agent-only endpoint to toggle a hub's isOperational status and invalidate the cache.
 */
async function toggleHubStatus(req, res, next) {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    // Invalidate cached hub list so next GET /hubs fetches fresh data
    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/v1/hubs
 * Admin-only endpoint to create a new hub and invalidate cache.
 */
async function createHub(req, res, next) {
  try {
    const { name, city, pincode, isOperational = true } = req.body;
    const hub = await Hub.create({ name, city, pincode, isOperational });
    hubCache.del(HUBS_CACHE_KEY);

    return res.status(201).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getHubs, toggleHubStatus, createHub };
