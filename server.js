const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');



dotenv.config();

const authRoutes = require('./src/routes/auth');
const employeeRoutes = require('./src/routes/employees');

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
// serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// Static folder for profile pictures
app.use(
  '/uploads',
  express.static(path.join(__dirname, process.env.UPLOAD_DIR || 'uploads'))
);

// Routes
app.use('/api', authRoutes);
app.use('/api', employeeRoutes);

// DB + start
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`Server running on port ${port}`));
  })
  .catch(err => {
    console.error('DB error:', err.message);
  });
