const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

const parcelEvents = new ParcelEvents();

// an unhandled 'error' event would crash the process, so always have a handler
parcelEvents.on('error', (err) => console.error('[EVENT ERROR]', err.message));

module.exports = parcelEvents; // single shared instance
