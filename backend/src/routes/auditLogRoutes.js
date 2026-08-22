const express = require('express');
const auditLogRepository = require('../repositories/auditLogRepository');
const { authenticateUser, authorizeRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authenticateUser, authorizeRole('ADMIN', 'HR'), async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
    const offset = (page - 1) * limit;

    const logs = await auditLogRepository.findAll({ limit, offset });
    const total = await auditLogRepository.countAll();

    return res.status(200).json({
      success: true,
      data: {
        logs,
        total,
        page,
        limit
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
