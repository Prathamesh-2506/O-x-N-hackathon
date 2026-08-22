const dashboardService = require('../services/dashboardService');

class DashboardController {
  async getEmployeeDashboard(req, res, next) {
    try {
      const data = await dashboardService.getEmployeeDashboard(req.employee);
      return res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Failed to fetch employee dashboard data.'
      });
    }
  }

  async getAdminDashboard(req, res, next) {
    try {
      const data = await dashboardService.getAdminDashboard();
      return res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DashboardController();
