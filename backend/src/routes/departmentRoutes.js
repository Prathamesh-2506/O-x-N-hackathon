const express = require('express');
const departmentRepository = require('../repositories/departmentRepository');
const { authenticateUser } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authenticateUser, async (req, res, next) => {
  try {
    const list = await departmentRepository.findAll();
    return res.status(200).json({
      success: true,
      data: list
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
