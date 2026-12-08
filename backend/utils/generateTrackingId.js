/**
 * Generate a unique tracking ID in the format SP<timestamp><3 random digits>.
 */
function generateTrackingId() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${Date.now()}${randomDigits}`;
}

module.exports = generateTrackingId;
