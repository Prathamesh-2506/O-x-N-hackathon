const express = require('express');
const employeeController = require('../controllers/employeeController');
const { authenticateUser, authorizeRole } = require('../middleware/authMiddleware');

const router = express.Router();

// ADMIN / HR route to list and search employees
router.get('/', authenticateUser, authorizeRole('ADMIN', 'HR'), employeeController.getAllEmployees);

// Allowed details viewing and updates
router.get('/:id', authenticateUser, employeeController.getProfile);
router.patch('/:id', authenticateUser, employeeController.updateProfile);

module.exports = router;
