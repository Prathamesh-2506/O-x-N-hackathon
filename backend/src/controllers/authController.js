const authService = require('../services/authService');
const { validateRegisterInput, validateLoginInput } = require('../utils/validation');

class AuthController {
  async register(req, res, next) {
    try {
      const ipAddress = req.ip;
      const userAgent = req.headers['user-agent'];

      const validation = validateRegisterInput(req.body);
      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed.',
          errors: validation.errors
        });
      }

      const { user, employee } = await authService.register(req.body, ipAddress, userAgent);

      return res.status(201).json({
        success: true,
        message: 'Registration successful! You can now log in.',
        data: {
          email: user.email,
          employeeCode: employee.employee_code
        }
      });
    } catch (error) {
      // Propagate database or business logic errors safely
      return res.status(400).json({
        success: false,
        message: error.message || 'Registration failed.'
      });
    }
  }

  async login(req, res, next) {
    try {
      const ipAddress = req.ip;
      const userAgent = req.headers['user-agent'];

      const validation = validateLoginInput(req.body);
      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed.',
          errors: validation.errors
        });
      }

      const { token, user, employee } = await authService.login({
        email: req.body.email,
        password: req.body.password,
        ipAddress,
        userAgent
      });

      // Set cookie options
      const isProduction = process.env.NODE_ENV === 'production';
      res.cookie('sid', token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      });

      return res.status(200).json({
        success: true,
        message: 'Login successful.',
        data: {
          user,
          employee
        }
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Login failed.'
      });
    }
  }

  async logout(req, res, next) {
    try {
      const token = req.cookies.sid;
      const ipAddress = req.ip;
      const userAgent = req.headers['user-agent'];

      if (token) {
        await authService.logout(token, ipAddress, userAgent);
      }

      res.clearCookie('sid', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });

      return res.status(200).json({
        success: true,
        message: 'Logout successful.'
      });
    } catch (error) {
      next(error);
    }
  }

  async me(req, res, next) {
    try {
      return res.status(200).json({
        success: true,
        data: {
          user: req.user,
          employee: req.employee
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
