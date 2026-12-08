const express = require('express');
const { getOverview, updateUserRole } = require('../controllers/adminController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.use(authGuard, authorize('admin'));
router.get('/overview', getOverview);
router.patch('/users/:id/role', updateUserRole);

module.exports = router;
