const parcelEvents = require('../events/parcelEvents');

/**
 * Simulates sending an asynchronous SMS notification when a parcel is booked.
 * Runs in the background so the POST /parcels HTTP response is never blocked.
 */
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} | ${trackingId} -> ${destinationCity} (${email})`);

    // Simulate 2-second external SMS gateway delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(`[NOTIFY] done ${new Date().toISOString()} | ${trackingId}`);
  } catch (err) {
    // Never allow background listener errors to crash the server
    console.error(`[NOTIFY] error ${new Date().toISOString()} |`, err.message);
  }
});
