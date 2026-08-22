const crypto = require('crypto');
const db = require('../config/db');
const userRepository = require('../repositories/userRepository');
const employeeRepository = require('../repositories/employeeRepository');
const sessionRepository = require('../repositories/sessionRepository');
const auditLogRepository = require('../repositories/auditLogRepository');
const { hashPassword, verifyPassword } = require('../utils/crypto');

class AuthService {
  async register({ employeeCode, firstName, lastName, email, password, role }, ipAddress, userAgent) {
    // 1. Validate role. Public registrations are forced to EMPLOYEE.
    let finalRole = 'EMPLOYEE';
    if (role && (role === 'ADMIN' || role === 'HR')) {
      // Reject public self-registration as ADMIN/HR
      throw new Error('Unauthorized role assignment. ADMIN and HR registration is restricted.');
    }

    // 2. Check if user or employee already exists
    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('Email is already registered.');
    }

    const existingEmployee = await employeeRepository.findByEmployeeCode(employeeCode);
    if (existingEmployee) {
      throw new Error('Employee code is already registered.');
    }

    // 3. Hash Password
    const passwordHash = await hashPassword(password);

    // 4. Perform transactional insert
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      // Create User
      const userQuery = `
        INSERT INTO users (email, password_hash, role, status)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `;
      const userRes = await client.query(userQuery, [email, passwordHash, finalRole, 'ACTIVE']);
      const user = userRes.rows[0];

      // Create Employee
      const employee = await employeeRepository.create(client, {
        userId: user.id,
        employeeCode,
        firstName,
        lastName,
        designation: 'Software Engineer Trainee',
        employmentStatus: 'FULL_TIME'
      });

      // Create default Salary Structure
      const basic = 3000.00;
      const allowances = 500.00;
      const deductions = 100.00;
      const gross = basic + allowances;
      const net = gross - deductions;

      await client.query(
        `INSERT INTO salary_structures (employee_id, basic_salary, allowances, deductions, gross_salary, net_salary, effective_from)
         VALUES ($1, $2, $3, $4, $5, $6, CURRENT_DATE)`,
        [employee.id, basic, allowances, deductions, gross, net]
      );

      // Create audit log
      await auditLogRepository.create(client, {
        userId: user.id,
        action: 'REGISTER',
        entityType: 'USERS',
        entityId: user.id,
        metadata: { email, employeeCode, role: finalRole },
        ipAddress,
        userAgent
      });

      await client.query('COMMIT');
      return { user, employee };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async login({ email, password, ipAddress, userAgent }) {
    // 1. Find User (using parameterized query via repository)
    const user = await userRepository.findByEmail(email);
    if (!user) {
      // Generic error to prevent account enumeration
      throw new Error('Invalid email or password.');
    }

    if (user.status !== 'ACTIVE') {
      throw new Error('Your account is currently inactive or suspended. Please contact HR.');
    }

    // 2. Verify Password
    const isValid = await verifyPassword(password, user.password_hash);
    if (!isValid) {
      throw new Error('Invalid email or password.');
    }

    // 3. Update Last Login
    await userRepository.updateLastLogin(user.id);

    // 4. Generate cryptographically secure session token (32 bytes)
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    
    // Session expires in 24 hours
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    // 5. Create Session in Database
    await sessionRepository.create({
      userId: user.id,
      tokenHash,
      expiresAt,
      ipAddress,
      userAgent
    });

    // 6. Fetch Employee details
    const employee = await employeeRepository.findByUserId(user.id);

    // 7. Write to Audit Log
    await auditLogRepository.create(null, {
      userId: user.id,
      action: 'LOGIN',
      entityType: 'USERS',
      entityId: user.id,
      metadata: { email: user.email, role: user.role },
      ipAddress,
      userAgent
    });

    // Strip password hash before returning
    delete user.password_hash;

    return {
      token: rawToken,
      user,
      employee
    };
  }

  async verifySession(token) {
    if (!token) return null;

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const session = await sessionRepository.findByHash(tokenHash);
    if (!session) {
      return null;
    }

    // Update last used at time (occasionally or every verify)
    await sessionRepository.updateLastUsed(session.id);

    // Fetch employee
    const employee = await employeeRepository.findByUserId(session.user_id);

    return {
      user: {
        id: session.user_id,
        email: session.email,
        role: session.role,
        status: session.user_status
      },
      employee
    };
  }

  async logout(token, ipAddress, userAgent) {
    if (!token) return;

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const session = await sessionRepository.findByHash(tokenHash);

    if (session) {
      // Delete session
      await sessionRepository.deleteByHash(tokenHash);

      // Audit Log
      await auditLogRepository.create(null, {
        userId: session.user_id,
        action: 'LOGOUT',
        entityType: 'USERS',
        entityId: session.user_id,
        metadata: { email: session.email },
        ipAddress,
        userAgent
      });
    }
  }
}

module.exports = new AuthService();
