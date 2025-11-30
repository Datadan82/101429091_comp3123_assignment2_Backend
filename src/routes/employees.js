const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');
const Employee = require('../models/Employee');
const auth = require('../middleware/auth'); // keep your existing auth

// ---------- MULTER SETUP ----------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // relative to backend root
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, unique + ext);
  },
});

const upload = multer({ storage });

// ----------------------
// CREATE EMPLOYEE (with optional photo)
// POST /employees
// ----------------------
router.post('/employees', auth, upload.single('photo'), async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      department,
      position,
      salary,
    } = req.body;

    if (
      !firstName ||
      !lastName ||
      !email ||
      !department ||
      !position ||
      salary === undefined
    ) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    let photo;
    if (req.file) {
      photo = `/uploads/${req.file.filename}`;
    }

    const employee = new Employee({
      firstName,
      lastName,
      email,
      department,
      position,
      salary,
      photo,
    });

    const saved = await employee.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error('Create employee error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ----------------------
// GET ALL EMPLOYEES
// GET /employees
// ----------------------
router.get('/employees', auth, async (req, res) => {
  try {
    const employees = await Employee.find();
    res.json(employees);
  } catch (err) {
    console.error('Get employees error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ----------------------
// SEARCH EMPLOYEES
// GET /employees/search?department=&position=
// ----------------------
router.get('/employees/search', auth, async (req, res) => {
  try {
    const { department, position } = req.query;

    const filter = {};

    if (department) {
      filter.department = new RegExp(department, 'i');
    }

    if (position) {
      filter.position = new RegExp(position, 'i');
    }

    const employees = await Employee.find(filter);
    res.json(employees);
  } catch (err) {
    console.error('Search employees error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ----------------------
// GET ONE EMPLOYEE BY ID
// GET /employees/:id
// ----------------------
router.get('/employees/:id', auth, async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json(emp);
  } catch (err) {
    console.error('Get employee by id error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ----------------------
// UPDATE EMPLOYEE (with optional new photo)
// PUT /employees/:id
// ----------------------
router.put(
  '/employees/:id',
  auth,
  upload.single('photo'),
  async (req, res) => {
    try {
      const {
        firstName,
        lastName,
        email,
        department,
        position,
        salary,
      } = req.body;

      const update = {
        firstName,
        lastName,
        email,
        department,
        position,
        salary,
      };

      if (req.file) {
        update.photo = `/uploads/${req.file.filename}`;
      }

      const updated = await Employee.findByIdAndUpdate(
        req.params.id,
        update,
        { new: true }
      );

      if (!updated) {
        return res.status(404).json({ message: 'Employee not found' });
      }

      res.json(updated);
    } catch (err) {
      console.error('Update employee error:', err);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// ----------------------
// DELETE EMPLOYEE
// DELETE /employees/:id
// ----------------------
router.delete('/employees/:id', auth, async (req, res) => {
  try {
    const deleted = await Employee.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json({ message: 'Employee deleted' });
  } catch (err) {
    console.error('Delete employee error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
