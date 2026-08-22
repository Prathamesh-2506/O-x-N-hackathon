const db = require('../config/db');

class LeaveRepository {
  async findLeaveTypes() {
    const query = 'SELECT * FROM leave_types ORDER BY name ASC';
    const res = await db.query(query);
    return res.rows;
  }

  async findLeaveTypeById(id) {
    const query = 'SELECT * FROM leave_types WHERE id = $1';
    const res = await db.query(query, [id]);
    return res.rows[0];
  }

  async createLeaveRequest({ employeeId, leaveTypeId, startDate, endDate, reason }) {
    const query = `
      INSERT INTO leave_requests (employee_id, leave_type_id, start_date, end_date, reason, status)
      VALUES ($1, $2, $3, $4, $5, 'PENDING')
      RETURNING *
    `;
    const res = await db.query(query, [employeeId, leaveTypeId, startDate, endDate, reason]);
    return res.rows[0];
  }

  async checkOverlappingLeaves(employeeId, startDate, endDate, excludeId = null) {
    let query = `
      SELECT * FROM leave_requests
      WHERE employee_id = $1
        AND status IN ('PENDING', 'APPROVED')
        AND (
          (start_date <= $2 AND end_date >= $2) OR
          (start_date <= $3 AND end_date >= $3) OR
          (start_date >= $2 AND end_date <= $3)
        )
    `;
    const values = [employeeId, startDate, endDate];
    if (excludeId) {
      query += ' AND id != $4';
      values.push(excludeId);
    }
    const res = await db.query(query, values);
    return res.rows.length > 0;
  }

  async findByEmployeeId(employeeId) {
    const query = `
      SELECT lr.*, lt.name as leave_type_name
      FROM leave_requests lr
      JOIN leave_types lt ON lr.leave_type_id = lt.id
      WHERE lr.employee_id = $1
      ORDER BY lr.created_at DESC
    `;
    const res = await db.query(query, [employeeId]);
    return res.rows;
  }

  async findById(id) {
    const query = `
      SELECT lr.*, lt.name as leave_type_name, e.first_name, e.last_name, e.employee_code, e.user_id as employee_user_id
      FROM leave_requests lr
      JOIN leave_types lt ON lr.leave_type_id = lt.id
      JOIN employees e ON lr.employee_id = e.id
      WHERE lr.id = $1
    `;
    const res = await db.query(query, [id]);
    return res.rows[0];
  }

  async findAll({ status, departmentId, search, limit = 20, offset = 0 }) {
    let query = `
      SELECT lr.*, lt.name as leave_type_name, e.first_name, e.last_name, e.employee_code, d.name as department_name
      FROM leave_requests lr
      JOIN leave_types lt ON lr.leave_type_id = lt.id
      JOIN employees e ON lr.employee_id = e.id
      LEFT JOIN departments d ON e.department_id = d.id
      WHERE 1=1
    `;
    const values = [];
    let paramIndex = 1;

    if (status) {
      query += ` AND lr.status = $${paramIndex}`;
      values.push(status);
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

    query += ` ORDER BY lr.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    values.push(limit, offset);

    const res = await db.query(query, values);
    return res.rows;
  }

  async countAll({ status, departmentId, search }) {
    let query = `
      SELECT COUNT(*) as count
      FROM leave_requests lr
      JOIN employees e ON lr.employee_id = e.id
      WHERE 1=1
    `;
    const values = [];
    let paramIndex = 1;

    if (status) {
      query += ` AND lr.status = $${paramIndex}`;
      values.push(status);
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

  async updateStatus(clientOrDb, id, status, adminComment, reviewedBy) {
    const executor = clientOrDb || db;
    const query = `
      UPDATE leave_requests
      SET status = $1, admin_comment = $2, reviewed_by = $3, reviewed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE id = $4
      RETURNING *
    `;
    const res = await executor.query(query, [status, adminComment, reviewedBy, id]);
    return res.rows[0];
  }
}

module.exports = new LeaveRepository();
