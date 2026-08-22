const db = require('../config/db');

class EmployeeRepository {
  async findById(id) {
    const query = `
      SELECT e.*, u.email, u.role, u.status as user_status, d.name as department_name
      FROM employees e
      JOIN users u ON e.user_id = u.id
      LEFT JOIN departments d ON e.department_id = d.id
      WHERE e.id = $1
    `;
    const res = await db.query(query, [id]);
    return res.rows[0];
  }

  async findByUserId(userId) {
    const query = `
      SELECT e.*, u.email, u.role, u.status as user_status, d.name as department_name
      FROM employees e
      JOIN users u ON e.user_id = u.id
      LEFT JOIN departments d ON e.department_id = d.id
      WHERE e.user_id = $1
    `;
    const res = await db.query(query, [userId]);
    return res.rows[0];
  }

  async findByEmployeeCode(code) {
    const query = 'SELECT * FROM employees WHERE employee_code = $1';
    const res = await db.query(query, [code]);
    return res.rows[0];
  }

  async create(client, { userId, employeeCode, firstName, lastName, phone, address, dateOfBirth, departmentId, designation, joiningDate, employmentStatus }) {
    const query = `
      INSERT INTO employees (
        user_id, employee_code, first_name, last_name, phone, address,
        date_of_birth, department_id, designation, joining_date, employment_status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;
    const values = [
      userId, employeeCode, firstName, lastName, phone || null, address || null,
      dateOfBirth || null, departmentId || null, designation, joiningDate || new Date(),
      employmentStatus || 'FULL_TIME'
    ];
    const res = await client.query(query, values);
    return res.rows[0];
  }

  async update(id, { firstName, lastName, phone, address, dateOfBirth, designation, departmentId, employmentStatus }) {
    const query = `
      UPDATE employees
      SET first_name = $1, last_name = $2, phone = $3, address = $4,
          date_of_birth = $5, designation = $6, department_id = $7,
          employment_status = $8, updated_at = CURRENT_TIMESTAMP
      WHERE id = $9
      RETURNING *
    `;
    const values = [firstName, lastName, phone, address, dateOfBirth, designation, departmentId, employmentStatus, id];
    const res = await db.query(query, values);
    return res.rows[0];
  }

  async findAll({ search, departmentId, status, limit = 20, offset = 0 }) {
    let query = `
      SELECT e.*, u.email, u.role, u.status as user_status, d.name as department_name
      FROM employees e
      JOIN users u ON e.user_id = u.id
      LEFT JOIN departments d ON e.department_id = d.id
      WHERE 1=1
    `;
    const values = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND (e.first_name ILIKE $${paramIndex} OR e.last_name ILIKE $${paramIndex} OR e.employee_code ILIKE $${paramIndex} OR u.email ILIKE $${paramIndex})`;
      values.push(`%${search}%`);
      paramIndex++;
    }

    if (departmentId) {
      query += ` AND e.department_id = $${paramIndex}`;
      values.push(departmentId);
      paramIndex++;
    }

    if (status) {
      query += ` AND u.status = $${paramIndex}`;
      values.push(status);
      paramIndex++;
    }

    query += ` ORDER BY e.employee_code ASC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    values.push(limit, offset);

    const res = await db.query(query, values);
    return res.rows;
  }

  async countAll({ search, departmentId, status }) {
    let query = `
      SELECT COUNT(*) as count
      FROM employees e
      JOIN users u ON e.user_id = u.id
      WHERE 1=1
    `;
    const values = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND (e.first_name ILIKE $${paramIndex} OR e.last_name ILIKE $${paramIndex} OR e.employee_code ILIKE $${paramIndex} OR u.email ILIKE $${paramIndex})`;
      values.push(`%${search}%`);
      paramIndex++;
    }

    if (departmentId) {
      query += ` AND e.department_id = $${paramIndex}`;
      values.push(departmentId);
      paramIndex++;
    }

    if (status) {
      query += ` AND u.status = $${paramIndex}`;
      values.push(status);
      paramIndex++;
    }

    const res = await db.query(query, values);
    return parseInt(res.rows[0].count, 10);
  }
}

module.exports = new EmployeeRepository();
