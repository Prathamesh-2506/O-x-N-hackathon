const payrollService = require('../services/payrollService');

class PayrollController {
  async getMeSalary(req, res, next) {
    try {
      if (!req.employee) {
        return res.status(404).json({
          success: false,
          message: 'Employee profile not found.'
        });
      }
      const salary = await payrollService.getSalaryByEmployeeId(req.employee.id);
      return res.status(200).json({
        success: true,
        data: salary
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Failed to fetch payroll.'
      });
    }
  }

  async getSalaryByEmployeeId(req, res, next) {
    try {
      const { employeeId } = req.params;
      const salary = await payrollService.getSalaryByEmployeeId(employeeId);
      return res.status(200).json({
        success: true,
        data: salary
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Failed to fetch payroll.'
      });
    }
  }

  async updateSalary(req, res, next) {
    try {
      const { employeeId } = req.params;
      const { basicSalary, allowances, deductions } = req.body;
      const ipAddress = req.ip;
      const userAgent = req.headers['user-agent'];

      if (basicSalary === undefined) {
        return res.status(400).json({
          success: false,
          message: 'Basic salary is required.'
        });
      }

      const updated = await payrollService.updateSalaryStructure(
        req.user,
        {
          employeeId,
          basicSalary,
          allowances,
          deductions
        },
        ipAddress,
        userAgent
      );

      return res.status(200).json({
        success: true,
        message: 'Salary structure updated successfully.',
        data: updated
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Failed to update salary structure.'
      });
    }
  }

  async getAllSalaries(req, res, next) {
    try {
      const search = req.query.search;
      const departmentId = req.query.departmentId ? parseInt(req.query.departmentId, 10) : null;
      const page = parseInt(req.query.page, 10) || 1;
      const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);

      const data = await payrollService.getAllSalaryStructures({
        search,
        departmentId,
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

module.exports = new PayrollController();
