const express = require('express');
const payrollController = require('../controllers/payrollController');
const { authenticateUser, authorizeRole } = require('../middleware/authMiddleware');

const router = express.Router();

// Employees read-only access to their own payroll details
router.get('/me', authenticateUser, payrollController.getMeSalary);

// HR / Admin salary view and update endpoints
router.get('/employee/:employeeId', authenticateUser, authorizeRole('ADMIN', 'HR'), payrollController.getSalaryByEmployeeId);
router.patch('/:employeeId', authenticateUser, authorizeRole('ADMIN', 'HR'), payrollController.updateSalary);
router.get('/', authenticateUser, authorizeRole('ADMIN', 'HR'), payrollController.getAllSalaries);

module.exports = router;
