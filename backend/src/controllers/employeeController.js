const employeeRepository = require('../repositories/employeeRepository');
const db = require('../config/db');
const auditLogRepository = require('../repositories/auditLogRepository');
const { validatePhone } = require('../utils/validation');

class EmployeeController {
  async getProfile(req, res, next) {
    try {
      const { id } = req.params;
      const employee = await employeeRepository.findById(id);
      if (!employee) {
        return res.status(404).json({ success: false, message: 'Employee not found.' });
      }

      // Security check: Employee can only view their own profile unless they are ADMIN/HR
      if (req.user.role === 'EMPLOYEE' && employee.user_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Forbidden. Access denied.' });
      }

      return res.status(200).json({ success: true, data: employee });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip;
      const userAgent = req.headers['user-agent'];

      const employee = await employeeRepository.findById(id);
      if (!employee) {
        return res.status(404).json({ success: false, message: 'Employee not found.' });
      }

      // Security check: Employee can only edit their own profile
      if (req.user.role === 'EMPLOYEE' && employee.user_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Forbidden. Access denied.' });
      }

      const { firstName, lastName, phone, address, dateOfBirth, designation, departmentId, employmentStatus } = req.body;

      // Phone validation
      if (phone) {
        const phoneVal = validatePhone(phone);
        if (!phoneVal.valid) {
          return res.status(400).json({ success: false, message: phoneVal.message });
        }
      }

      // Restrict fields for Employee role
      let updatedData = {};
      if (req.user.role === 'EMPLOYEE') {
        // Employees can only update phone, address, date of birth, profile image
        updatedData = {
          firstName: firstName || employee.first_name,
          lastName: lastName || employee.last_name,
          phone: phone !== undefined ? phone : employee.phone,
          address: address !== undefined ? address : employee.address,
          dateOfBirth: dateOfBirth !== undefined ? dateOfBirth : employee.date_of_birth,
          designation: employee.designation,
          departmentId: employee.department_id,
          employmentStatus: employee.employment_status
        };
      } else {
        // Admin / HR can update everything
        updatedData = {
          firstName: firstName !== undefined ? firstName : employee.first_name,
          lastName: lastName !== undefined ? lastName : employee.last_name,
          phone: phone !== undefined ? phone : employee.phone,
          address: address !== undefined ? address : employee.address,
          dateOfBirth: dateOfBirth !== undefined ? dateOfBirth : employee.date_of_birth,
          designation: designation !== undefined ? designation : employee.designation,
          departmentId: departmentId !== undefined ? departmentId : employee.department_id,
          employmentStatus: employmentStatus !== undefined ? employmentStatus : employee.employment_status
        };
      }

      const updatedEmployee = await employeeRepository.update(id, updatedData);

      // Create Audit Log
      await auditLogRepository.create(null, {
        userId: req.user.id,
        action: req.user.role === 'EMPLOYEE' ? 'PROFILE_UPDATE' : 'EMPLOYEE_UPDATE',
        entityType: 'EMPLOYEES',
        entityId: id,
        metadata: { updatedFields: Object.keys(req.body) },
        ipAddress,
        userAgent
      });

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully.',
        data: updatedEmployee
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllEmployees(req, res, next) {
    try {
      const search = req.query.search;
      const departmentId = req.query.departmentId ? parseInt(req.query.departmentId, 10) : null;
      const status = req.query.status;
      const page = parseInt(req.query.page, 10) || 1;
      const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
      const offset = (page - 1) * limit;

      const employees = await employeeRepository.findAll({ search, departmentId, status, limit, offset });
      const total = await employeeRepository.countAll({ search, departmentId, status });

      return res.status(200).json({
        success: true,
        data: {
          employees,
          total,
          page,
          limit
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new EmployeeController();
