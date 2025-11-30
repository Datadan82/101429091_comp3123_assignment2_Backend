const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// POST /signup
router.post('/signup', async (req, res) => {
  try {
    let { email, password } = req.body;

    console.log('SIGNUP body:', req.body);

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    email = email.trim().toLowerCase();

    const existing = await User.findOne({ email });
    console.log('SIGNUP existing user:', existing);

    if (existing) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const user = new User({ email, password });
    await user.save();

    console.log('SIGNUP created user:', user._id);

    return res.status(201).json({ message: 'User created' });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /login
router.post('/login', async (req, res) => {
  try {
    let { email, password } = req.body;

    console.log('LOGIN body:', req.body);

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    email = email.trim().toLowerCase();

    const user = await User.findOne({ email });
    console.log('LOGIN found user:', user ? user._id : null);

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const match = await user.comparePassword(password);
    console.log('LOGIN password match:', match);

    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });

    res.json({ token, email: user.email });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


