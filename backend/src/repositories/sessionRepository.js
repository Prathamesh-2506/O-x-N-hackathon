const db = require('../config/db');

class SessionRepository {
  async create({ userId, tokenHash, expiresAt, ipAddress, userAgent }) {
    const query = `
      INSERT INTO sessions (user_id, token_hash, expires_at, ip_address, user_agent)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const res = await db.query(query, [userId, tokenHash, expiresAt, ipAddress, userAgent]);
    return res.rows[0];
  }

  async findByHash(tokenHash) {
    const query = `
      SELECT s.*, u.email, u.role, u.status as user_status
      FROM sessions s
      JOIN users u ON s.user_id = u.id
      WHERE s.token_hash = $1 AND s.expires_at > CURRENT_TIMESTAMP
    `;
    const res = await db.query(query, [tokenHash]);
    return res.rows[0];
  }

  async updateLastUsed(id) {
    const query = 'UPDATE sessions SET last_used_at = CURRENT_TIMESTAMP WHERE id = $1';
    await db.query(query, [id]);
  }

  async deleteByHash(tokenHash) {
    const query = 'DELETE FROM sessions WHERE token_hash = $1';
    await db.query(query, [tokenHash]);
  }

  async deleteExpired() {
    const query = 'DELETE FROM sessions WHERE expires_at <= CURRENT_TIMESTAMP';
    await db.query(query);
  }
}

module.exports = new SessionRepository();
