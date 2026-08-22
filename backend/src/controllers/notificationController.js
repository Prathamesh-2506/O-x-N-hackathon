const notificationRepository = require('../repositories/notificationRepository');

class NotificationController {
  async getNotifications(req, res, next) {
    try {
      const list = await notificationRepository.findByUserId(req.user.id);
      return res.status(200).json({
        success: true,
        data: list
      });
    } catch (error) {
      next(error);
    }
  }

  async markAsRead(req, res, next) {
    try {
      const { id } = req.params;
      const notification = await notificationRepository.markAsRead(id, req.user.id);
      if (!notification) {
        return res.status(404).json({
          success: false,
          message: 'Notification not found.'
        });
      }
      return res.status(200).json({
        success: true,
        message: 'Notification marked as read.',
        data: notification
      });
    } catch (error) {
      next(error);
    }
  }

  async markAllAsRead(req, res, next) {
    try {
      await notificationRepository.markAllAsRead(req.user.id);
      return res.status(200).json({
        success: true,
        message: 'All notifications marked as read.'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new NotificationController();
