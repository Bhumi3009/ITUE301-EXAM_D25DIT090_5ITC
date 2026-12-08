const Hub = require('../models/Hub');
const cache = require('../utils/cache');

const CACHE_KEY = 'hubs:all';

// GET /api/v1/hubs  (cached 60s, X-Cache: HIT | MISS)
exports.getHubs = async (req, res, next) => {
  try {
    const cached = cache.get(CACHE_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, hubs: cached });
    }
    const hubs = await Hub.find().sort({ city: 1 }).lean();
    cache.set(CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    res.status(200).json({ success: true, hubs });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/hubs/:id  (agent) toggles isOperational and invalidates cache
exports.toggleHub = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });

    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(CACHE_KEY); // next GET /hubs will be a MISS

    res.status(200).json({ success: true, hub });
  } catch (err) {
    next(err);
  }
};
