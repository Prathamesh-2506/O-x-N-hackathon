const express = require('express');
const leaveController = require('../controllers/leaveController');
const { authenticateUser, authorizeRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/types', authenticateUser, leaveController.getLeaveTypes);
router.post('/', authenticateUser, leaveController.applyLeave);
router.get('/me', authenticateUser, leaveController.getMeLeaves);

// HR / Admin review and request viewing endpoints
router.get('/', authenticateUser, authorizeRole('ADMIN', 'HR'), leaveController.getAllRequests);
router.patch('/:id/review', authenticateUser, authorizeRole('ADMIN', 'HR'), leaveController.reviewLeave);

module.exports = router;
