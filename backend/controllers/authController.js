const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

/**
 * POST /api/v1/auth/register
 * Registers a new customer. Always forces role = 'customer' regardless of request body.
 */
async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;

    if (!password || String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Explicitly pick fields and hardcode role to 'customer' to prevent privilege escalation
    const customer = await Customer.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: 'customer',
    });

    const customerSafe = {
      _id: customer._id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      role: customer.role,
      createdAt: customer.createdAt,
    };

    return res.status(201).json({
      success: true,
      customer: customerSafe,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/v1/auth/login
 * Authenticates a customer or agent and issues a 1-hour JWT containing { id, role }.
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    // Explicitly select password because schema has select: false
    const customer = await Customer.findOne({ email: String(email).toLowerCase() }).select('+password');
    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await bcrypt.compare(password, customer.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = jwt.sign(
      { id: customer._id.toString(), role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    const customerSafe = {
      _id: customer._id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      role: customer.role,
    };

    return res.status(200).json({
      success: true,
      token,
      customer: customerSafe,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login };
