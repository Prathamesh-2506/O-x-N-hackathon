const express = require('express');
const attendanceController = require('../controllers/attendanceController');
const { authenticateUser, authorizeRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/check-in', authenticateUser, attendanceController.checkIn);
router.post('/check-out', authenticateUser, attendanceController.checkOut);
router.get('/status/today', authenticateUser, attendanceController.getTodayStatus);
router.get('/me', authenticateUser, attendanceController.getMeHistory);

// Admin / HR only route
router.get('/', authenticateUser, authorizeRole('ADMIN', 'HR'), attendanceController.getAllAttendance);

module.exports = router;
