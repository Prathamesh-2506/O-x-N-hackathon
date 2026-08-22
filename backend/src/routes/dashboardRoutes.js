const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { authenticateUser, authorizeRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/employee', authenticateUser, dashboardController.getEmployeeDashboard);
router.get('/admin', authenticateUser, authorizeRole('ADMIN', 'HR'), dashboardController.getAdminDashboard);

module.exports = router;
