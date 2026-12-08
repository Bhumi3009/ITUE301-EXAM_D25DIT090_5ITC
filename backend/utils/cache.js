const NodeCache = require('node-cache');

// one shared cache instance, 60 second TTL
module.exports = new NodeCache({ stdTTL: 60 });
