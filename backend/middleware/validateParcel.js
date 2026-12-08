/**
 * Validates POST /api/v1/parcels request body before any database call.
 * Checks destinationCity (non-empty), weightKg (numeric), and serviceType (allowed value).
 */
function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;
  const errors = [];

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    errors.push('destinationCity must be a non-empty string');
  }

  const numericWeight = Number(weightKg);
  if (weightKg === undefined || weightKg === null || weightKg === '' || Number.isNaN(numericWeight) || !Number.isFinite(numericWeight)) {
    errors.push('weightKg must be a valid number');
  }

  const allowedServiceTypes = ['standard', 'express'];
  if (serviceType !== undefined && !allowedServiceTypes.includes(serviceType)) {
    errors.push("serviceType must be either 'standard' or 'express'");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid parcel input',
      errors,
    });
  }

  return next();
}

module.exports = validateParcel;
