const EventEmitter = require('events');

/**
 * Custom EventEmitter for parcel lifecycle events.
 * Exported as a single shared instance across the application.
 */
class ParcelEvents extends EventEmitter {}

module.exports = new ParcelEvents();
