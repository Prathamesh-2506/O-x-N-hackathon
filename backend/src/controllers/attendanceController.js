const attendanceService = require('../services/attendanceService');

class AttendanceController {
  async checkIn(req, res, next) {
    try {
      const ipAddress = req.ip;
      const userAgent = req.headers['user-agent'];

      const record = await attendanceService.checkIn(req.employee, ipAddress, userAgent);

      return res.status(200).json({
        success: true,
        message: 'Checked in successfully.',
        data: record
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Check-in failed.'
      });
    }
  }

  async checkOut(req, res, next) {
    try {
      const ipAddress = req.ip;
      const userAgent = req.headers['user-agent'];

      const record = await attendanceService.checkOut(req.employee, ipAddress, userAgent);

      return res.status(200).json({
        success: true,
        message: 'Checked out successfully.',
        data: record
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Checkout failed.'
      });
    }
  }

  async getTodayStatus(req, res, next) {
    try {
      if (!req.employee) {
        return res.status(200).json({
          success: true,
          data: { checkedIn: false, checkedOut: false, record: null }
        });
      }
      const status = await attendanceService.getTodayStatus(req.employee.id);
      return res.status(200).json({
        success: true,
        data: status
      });
    } catch (error) {
      next(error);
    }
  }

  async getMeHistory(req, res, next) {
    try {
      if (!req.employee) {
        return res.status(200).json({
          success: true,
          data: { records: [], total: 0 }
        });
      }
      const page = parseInt(req.query.page, 10) || 1;
      const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
      const offset = (page - 1) * limit;

      const data = await attendanceService.getEmployeeHistory(req.employee.id, limit, offset);

      return res.status(200).json({
        success: true,
        data: {
          records: data.records,
          total: data.total,
          page,
          limit
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllAttendance(req, res, next) {
    try {
      const date = req.query.date; // YYYY-MM-DD
      const departmentId = req.query.departmentId ? parseInt(req.query.departmentId, 10) : null;
      const search = req.query.search;
      const page = parseInt(req.query.page, 10) || 1;
      const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);

      // Validate limit query parameter bounds as requested in prompt pagination rules
      if (limit > 100 || limit <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid pagination limits. Must be between 1 and 100.'
        });
      }

      const data = await attendanceService.getAllAttendance({
        date,
        departmentId,
        search,
        page,
        limit
      });

      return res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AttendanceController();
