const db = require('../config/db');

class PayrollRepository {
  async findByEmployeeId(employeeId) {
    const query = `
      SELECT ss.*, e.first_name, e.last_name, e.employee_code, d.name as department_name
      FROM salary_structures ss
      JOIN employees e ON ss.employee_id = e.id
      LEFT JOIN departments d ON e.department_id = d.id
      WHERE ss.employee_id = $1
    `;
    const res = await db.query(query, [employeeId]);
    return res.rows[0];
  }

  async findAll({ search, departmentId, limit = 20, offset = 0 }) {
    let query = `
      SELECT ss.*, e.first_name, e.last_name, e.employee_code, d.name as department_name
      FROM salary_structures ss
      JOIN employees e ON ss.employee_id = e.id
      LEFT JOIN departments d ON e.department_id = d.id
      WHERE 1=1
    `;
    const values = [];
    let paramIndex = 1;

    if (departmentId) {
      query += ` AND e.department_id = $${paramIndex}`;
      values.push(departmentId);
      paramIndex++;
    }

    if (search) {
      query += ` AND (e.first_name ILIKE $${paramIndex} OR e.last_name ILIKE $${paramIndex} OR e.employee_code ILIKE $${paramIndex})`;
      values.push(`%${search}%`);
      paramIndex++;
    }

    query += ` ORDER BY e.employee_code ASC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    values.push(limit, offset);

    const res = await db.query(query, values);
    return res.rows;
  }

  async countAll({ search, departmentId }) {
    let query = `
      SELECT COUNT(*) as count
      FROM salary_structures ss
      JOIN employees e ON ss.employee_id = e.id
      WHERE 1=1
    `;
    const values = [];
    let paramIndex = 1;

    if (departmentId) {
      query += ` AND e.department_id = $${paramIndex}`;
      values.push(departmentId);
      paramIndex++;
    }

    if (search) {
      query += ` AND (e.first_name ILIKE $${paramIndex} OR e.last_name ILIKE $${paramIndex} OR e.employee_code ILIKE $${paramIndex})`;
      values.push(`%${search}%`);
      paramIndex++;
    }

    const res = await db.query(query, values);
    return parseInt(res.rows[0].count, 10);
  }

  async updateSalary(clientOrDb, { employeeId, basicSalary, allowances, deductions, grossSalary, netSalary }) {
    const executor = clientOrDb || db;
    const query = `
      INSERT INTO salary_structures (employee_id, basic_salary, allowances, deductions, gross_salary, net_salary, effective_from)
      VALUES ($1, $2, $3, $4, $5, $6, CURRENT_DATE)
      ON CONFLICT (employee_id)
      DO UPDATE SET
        basic_salary = EXCLUDED.basic_salary,
        allowances = EXCLUDED.allowances,
        deductions = EXCLUDED.deductions,
        gross_salary = EXCLUDED.gross_salary,
        net_salary = EXCLUDED.net_salary,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;
    const res = await executor.query(query, [employeeId, basicSalary, allowances, deductions, grossSalary, netSalary]);
    return res.rows[0];
  }
}

module.exports = new PayrollRepository();
