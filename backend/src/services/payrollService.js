const db = require('../config/db');
const payrollRepository = require('../repositories/payrollRepository');
const notificationRepository = require('../repositories/notificationRepository');
const auditLogRepository = require('../repositories/auditLogRepository');
const employeeRepository = require('../repositories/employeeRepository');

class PayrollService {
  async getSalaryByEmployeeId(employeeId) {
    const salary = await payrollRepository.findByEmployeeId(employeeId);
    if (!salary) {
      throw new Error('Salary structure not found for this employee.');
    }
    return salary;
  }

  async updateSalaryStructure(adminUser, { employeeId, basicSalary, allowances, deductions }, ipAddress, userAgent) {
    const basic = parseFloat(basicSalary);
    const allow = parseFloat(allowances || 0.00);
    const ded = parseFloat(deductions || 0.00);

    if (isNaN(basic) || basic < 0) {
      throw new Error('Basic salary must be a positive number.');
    }
    if (isNaN(allow) || allow < 0) {
      throw new Error('Allowances must be a positive number.');
    }
    if (isNaN(ded) || ded < 0) {
      throw new Error('Deductions must be a positive number.');
    }

    const grossSalary = basic + allow;
    const netSalary = grossSalary - ded;

    if (netSalary < 0) {
      throw new Error('Deductions cannot exceed the gross salary.');
    }

    // Verify employee exists
    const employee = await employeeRepository.findById(employeeId);
    if (!employee) {
      throw new Error('Employee not found.');
    }

    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      const updatedSalary = await payrollRepository.updateSalary(client, {
        employeeId,
        basicSalary: basic,
        allowances: allow,
        deductions: ded,
        grossSalary,
        netSalary
      });

      // Notify the Employee
      await notificationRepository.create(client, {
        userId: employee.user_id,
        title: 'Payroll Structure Updated',
        message: `Your salary structure has been updated. Net Salary: $${netSalary.toFixed(2)}.`,
        type: 'PAYROLL'
      });

      // Write Audit Log
      await auditLogRepository.create(client, {
        userId: adminUser.id,
        action: 'SALARY_UPDATE',
        entityType: 'SALARY_STRUCTURES',
        entityId: updatedSalary.id,
        metadata: { basic, allowances: allow, deductions: ded, grossSalary, netSalary, employeeId },
        ipAddress,
        userAgent
      });

      await client.query('COMMIT');
      return updatedSalary;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getAllSalaryStructures({ search, departmentId, page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    const records = await payrollRepository.findAll({ search, departmentId, limit, offset });
    const total = await payrollRepository.countAll({ search, departmentId });
    return { records, total, page, limit };
  }
}

module.exports = new PayrollService();
