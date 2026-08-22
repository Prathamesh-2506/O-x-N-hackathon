const express = require('express');
const notificationController = require('../controllers/notificationController');
const { authenticateUser } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authenticateUser, notificationController.getNotifications);
router.patch('/read-all', authenticateUser, notificationController.markAllAsRead);
router.patch('/:id/read', authenticateUser, notificationController.markAsRead);

module.exports = router;
