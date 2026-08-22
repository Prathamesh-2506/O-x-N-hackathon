const db = require('../config/db');

class AttendanceRepository {
  async findByEmployeeIdAndDate(employeeId, date) {
    const query = `
      SELECT * FROM attendance
      WHERE employee_id = $1 AND attendance_date = $2
    `;
    const res = await db.query(query, [employeeId, date]);
    return res.rows[0];
  }

  async findById(id) {
    const query = `
      SELECT a.*, e.first_name, e.last_name, e.employee_code, d.name as department_name
      FROM attendance a
      JOIN employees e ON a.employee_id = e.id
      LEFT JOIN departments d ON e.department_id = d.id
      WHERE a.id = $1
    `;
    const res = await db.query(query, [id]);
    return res.rows[0];
  }

  async createCheckIn({ employeeId, date, checkInTime }) {
    const query = `
      INSERT INTO attendance (employee_id, attendance_date, check_in, status)
      VALUES ($1, $2, $3, 'PRESENT')
      RETURNING *
    `;
    const res = await db.query(query, [employeeId, date, checkInTime]);
    return res.rows[0];
  }

  async updateCheckOut(id, checkOutTime, totalHours, status = 'PRESENT') {
    const query = `
      UPDATE attendance
      SET check_out = $1, total_hours = $2, status = $3, updated_at = CURRENT_TIMESTAMP
      WHERE id = $4
      RETURNING *
    `;
    const res = await db.query(query, [checkOutTime, totalHours, status, id]);
    return res.rows[0];
  }

  async findHistoryByEmployeeId(employeeId, { limit = 20, offset = 0 }) {
    const query = `
      SELECT * FROM attendance
      WHERE employee_id = $1
      ORDER BY attendance_date DESC
      LIMIT $2 OFFSET $3
    `;
    const res = await db.query(query, [employeeId, limit, offset]);
    return res.rows;
  }

  async countHistoryByEmployeeId(employeeId) {
    const query = 'SELECT COUNT(*) as count FROM attendance WHERE employee_id = $1';
    const res = await db.query(query, [employeeId]);
    return parseInt(res.rows[0].count, 10);
  }

  async findAll({ date, departmentId, search, limit = 20, offset = 0 }) {
    let query = `
      SELECT a.*, e.first_name, e.last_name, e.employee_code, d.name as department_name
      FROM attendance a
      JOIN employees e ON a.employee_id = e.id
      LEFT JOIN departments d ON e.department_id = d.id
      WHERE 1=1
    `;
    const values = [];
    let paramIndex = 1;

    if (date) {
      query += ` AND a.attendance_date = $${paramIndex}`;
      values.push(date);
      paramIndex++;
    }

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

    query += ` ORDER BY a.attendance_date DESC, e.employee_code ASC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    values.push(limit, offset);

    const res = await db.query(query, values);
    return res.rows;
  }

  async countAll({ date, departmentId, search }) {
    let query = `
      SELECT COUNT(*) as count
      FROM attendance a
      JOIN employees e ON a.employee_id = e.id
      WHERE 1=1
    `;
    const values = [];
    let paramIndex = 1;

    if (date) {
      query += ` AND a.attendance_date = $${paramIndex}`;
      values.push(date);
      paramIndex++;
    }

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
}

module.exports = new AttendanceRepository();
