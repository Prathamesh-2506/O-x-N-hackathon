const db = require('../config/db');

class NotificationRepository {
  async create(clientOrDb, { userId, title, message, type }) {
    const executor = clientOrDb || db;
    const query = `
      INSERT INTO notifications (user_id, title, message, type)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const res = await executor.query(query, [userId, title, message, type]);
    return res.rows[0];
  }

  async findByUserId(userId, limit = 20) {
    const query = `
      SELECT * FROM notifications
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT $2
    `;
    const res = await db.query(query, [userId, limit]);
    return res.rows;
  }

  async markAsRead(id, userId) {
    const query = `
      UPDATE notifications
      SET is_read = TRUE
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `;
    const res = await db.query(query, [id, userId]);
    return res.rows[0];
  }

  async markAllAsRead(userId) {
    const query = `
      UPDATE notifications
      SET is_read = TRUE
      WHERE user_id = $1
      RETURNING COUNT(*) as count
    `;
    const res = await db.query(query, [userId]);
    return res.rows[0];
  }
}

module.exports = new NotificationRepository();
