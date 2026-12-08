const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');

/**
 * GET /api/v1/admin/overview
 * Admin-only endpoint returning all users, hubs, and parcels.
 */
async function getOverview(req, res, next) {
  try {
    const [users, hubs, parcels] = await Promise.all([
      Customer.find().sort({ createdAt: -1 }).lean(),
      Hub.find().sort({ city: 1 }).lean(),
      Parcel.find()
        .sort({ createdAt: -1 })
        .populate('originHubId', 'name city')
        .populate('customerId', 'name email')
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      users,
      hubs,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/v1/admin/users/:id/role
 * Admin-only endpoint to update a user's role ('customer' | 'agent' | 'admin').
 */
async function updateUserRole(req, res, next) {
  try {
    const { role } = req.body;
    if (!['customer', 'agent', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be 'customer', 'agent', or 'admin'.",
      });
    }

    const user = await Customer.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getOverview, updateUserRole };
