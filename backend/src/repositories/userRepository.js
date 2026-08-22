const db = require('../config/db');

class UserRepository {
  async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1';
    const res = await db.query(query, [email]);
    return res.rows[0];
  }

  async findById(id) {
    const query = 'SELECT * FROM users WHERE id = $1';
    const res = await db.query(query, [id]);
    return res.rows[0];
  }

  async create(email, passwordHash, role, status = 'ACTIVE') {
    const query = `
      INSERT INTO users (email, password_hash, role, status)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const res = await db.query(query, [email, passwordHash, role, status]);
    return res.rows[0];
  }

  async updateLastLogin(id) {
    const query = 'UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1';
    await db.query(query, [id]);
  }
}

module.exports = new UserRepository();
