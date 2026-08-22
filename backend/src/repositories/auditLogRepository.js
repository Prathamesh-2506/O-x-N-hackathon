const db = require('../config/db');

class AuditLogRepository {
  async create(clientOrDb, { userId, action, entityType, entityId, metadata, ipAddress, userAgent }) {
    const executor = clientOrDb || db;
    const query = `
      INSERT INTO audit_logs (user_id, action, entity_type, entity_id, metadata, ip_address, user_agent)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const res = await executor.query(query, [
      userId || null,
      action,
      entityType,
      entityId || null,
      metadata ? JSON.stringify(metadata) : null,
      ipAddress || null,
      userAgent || null
    ]);
    return res.rows[0];
  }

  async findAll({ limit = 20, offset = 0 }) {
    const query = `
      SELECT a.*, u.email as user_email
      FROM audit_logs a
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY a.created_at DESC
      LIMIT $1 OFFSET $2
    `;
    const res = await db.query(query, [limit, offset]);
    return res.rows;
  }

  async countAll() {
    const query = 'SELECT COUNT(*) as count FROM audit_logs';
    const res = await db.query(query);
    return parseInt(res.rows[0].count, 10);
  }
}

module.exports = new AuditLogRepository();
