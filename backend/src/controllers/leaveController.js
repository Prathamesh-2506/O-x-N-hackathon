const leaveService = require('../services/leaveService');

class LeaveController {
  async getLeaveTypes(req, res, next) {
    try {
      const types = await leaveService.getLeaveTypes();
      return res.status(200).json({
        success: true,
        data: types
      });
    } catch (error) {
      next(error);
    }
  }

  async applyLeave(req, res, next) {
    try {
      const { leaveTypeId, startDate, endDate, reason } = req.body;
      
      if (!leaveTypeId || !startDate || !endDate || !reason || reason.trim() === '') {
        return res.status(400).json({
          success: false,
          message: 'All fields (leave type, start date, end date, reason) are required.'
        });
      }

      const request = await leaveService.applyLeave(req.employee, {
        leaveTypeId: parseInt(leaveTypeId, 10),
        startDate,
        endDate,
        reason
      });

      return res.status(201).json({
        success: true,
        message: 'Leave request submitted successfully.',
        data: request
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Failed to submit leave request.'
      });
    }
  }

  async reviewLeave(req, res, next) {
    try {
      const { id } = req.params;
      const { status, adminComment } = req.body;
      const ipAddress = req.ip;
      const userAgent = req.headers['user-agent'];

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Review decision status is required.'
        });
      }

      const request = await leaveService.reviewLeave(
        req.user,
        id,
        { status, adminComment },
        ipAddress,
        userAgent
      );

      return res.status(200).json({
        success: true,
        message: `Leave request successfully ${status.toLowerCase()}.`,
        data: request
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Failed to review leave request.'
      });
    }
  }

  async getMeLeaves(req, res, next) {
    try {
      if (!req.employee) {
        return res.status(200).json({
          success: true,
          data: []
        });
      }
      const records = await leaveService.getEmployeeLeaves(req.employee.id);
      return res.status(200).json({
        success: true,
        data: records
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllRequests(req, res, next) {
    try {
      const status = req.query.status;
      const departmentId = req.query.departmentId ? parseInt(req.query.departmentId, 10) : null;
      const search = req.query.search;
      const page = parseInt(req.query.page, 10) || 1;
      const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);

      const data = await leaveService.getAllRequests({ status, departmentId, search, page, limit });
      
      return res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new LeaveController();
