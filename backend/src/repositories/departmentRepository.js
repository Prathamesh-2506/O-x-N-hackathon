const db = require('../config/db');

class DepartmentRepository {
  async findAll() {
    const query = 'SELECT * FROM departments ORDER BY name ASC';
    const res = await db.query(query);
    return res.rows;
  }
}

module.exports = new DepartmentRepository();
