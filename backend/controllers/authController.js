const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

// POST /api/v1/auth/register  (role is ALWAYS customer; any client role is ignored)
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'name, email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const customer = await Customer.create({ name, email, password: hashed, phone, role: 'customer' });

    res.status(201).json({
      success: true,
      customer: { id: customer._id, name: customer.name, email: customer.email, phone: customer.phone, role: customer.role },
    });
  } catch (err) {
    next(err); // duplicate email -> 409 via error handler
  }
};

// POST /api/v1/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'email and password are required' });
    }
    const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
    if (!customer || !(await bcrypt.compare(password, customer.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.status(200).json({
      success: true,
      token,
      customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role },
    });
  } catch (err) {
    next(err);
  }
};
