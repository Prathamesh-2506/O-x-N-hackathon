const { Client } = require('pg');
const { hashPassword } = require('./src/utils/crypto');

async function seed() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('DATABASE_URL is not defined in environment variables.');
    process.exit(1);
  }

  console.log('Connecting to database for seeding...');
  const client = new Client({ connectionString: databaseUrl });

  try {
    await client.connect();
    console.log('Connected successfully. Starting seed operation...');

    // Begin transaction
    await client.query('BEGIN');

    // 1. Clear existing data
    console.log('Cleaning existing database records...');
    await client.query('TRUNCATE sessions, audit_logs, notifications, salary_structures, leave_requests, attendance, employees, departments, leave_types, users CASCADE;');

    // 2. Insert Departments
    console.log('Seeding departments...');
    const depts = [
      { name: 'Engineering', description: 'Software design and development' },
      { name: 'Human Resources', description: 'Recruitment, employee relations and operations' },
      { name: 'Finance', description: 'Financial planning, accounting and salary payroll' },
      { name: 'Marketing', description: 'Sales, promotions and client relations' },
      { name: 'Operations', description: 'Daily business logistics and operations' }
    ];
    const deptMap = {};
    for (const d of depts) {
      const res = await client.query(
        'INSERT INTO departments (name, description) VALUES ($1, $2) RETURNING id',
        [d.name, d.description]
      );
      deptMap[d.name] = res.rows[0].id;
    }

    // 3. Insert Leave Types
    console.log('Seeding leave types...');
    const leaveTypes = [
      { name: 'PAID', description: 'Standard annual paid leave entitlement', default_days: 15 },
      { name: 'SICK', description: 'Paid medical/sick leave entitlement', default_days: 10 },
      { name: 'UNPAID', description: 'Leave without pay', default_days: 30 }
    ];
    const leaveTypeMap = {};
    for (const lt of leaveTypes) {
      const res = await client.query(
        'INSERT INTO leave_types (name, description, default_days) VALUES ($1, $2, $3) RETURNING id',
        [lt.name, lt.description, lt.default_days]
      );
      leaveTypeMap[lt.name] = res.rows[0].id;
    }

    // 4. Seed Users and Employees
    console.log('Seeding users and employees...');
    const defaultPassword = 'Password@123';
    const passwordHash = await hashPassword(defaultPassword);

    const usersToSeed = [
      {
        email: 'admin@dayflow.com',
        role: 'ADMIN',
        code: 'EMP-001',
        first: 'Super',
        last: 'Admin',
        phone: '1234567890',
        designation: 'Chief Executive Officer',
        dept: 'Operations',
        salary: { basic: 9000.00, allowances: 2000.00, deductions: 500.00 }
      },
      {
        email: 'hr@dayflow.com',
        role: 'HR',
        code: 'EMP-002',
        first: 'HR',
        last: 'Manager',
        phone: '1234567891',
        designation: 'Human Resource Director',
        dept: 'Human Resources',
        salary: { basic: 6000.00, allowances: 1200.00, deductions: 400.00 }
      },
      {
        email: 'alice@dayflow.com',
        role: 'EMPLOYEE',
        code: 'EMP-003',
        first: 'Alice',
        last: 'Smith',
        phone: '1234567892',
        designation: 'Senior Software Engineer',
        dept: 'Engineering',
        salary: { basic: 7000.00, allowances: 1500.00, deductions: 450.00 }
      },
      {
        email: 'bob@dayflow.com',
        role: 'EMPLOYEE',
        code: 'EMP-004',
        first: 'Bob',
        last: 'Jones',
        phone: '1234567893',
        designation: 'Software Developer',
        dept: 'Engineering',
        salary: { basic: 5000.00, allowances: 1000.00, deductions: 350.00 }
      },
      {
        email: 'charlie@dayflow.com',
        role: 'EMPLOYEE',
        code: 'EMP-005',
        first: 'Charlie',
        last: 'Brown',
        phone: '1234567894',
        designation: 'HR Recruiter',
        dept: 'Human Resources',
        salary: { basic: 4500.00, allowances: 800.00, deductions: 300.00 }
      },
      {
        email: 'david@dayflow.com',
        role: 'EMPLOYEE',
        code: 'EMP-006',
        first: 'David',
        last: 'Miller',
        phone: '1234567895',
        designation: 'Financial Analyst',
        dept: 'Finance',
        salary: { basic: 5500.00, allowances: 1100.00, deductions: 350.00 }
      },
      {
        email: 'emma@dayflow.com',
        role: 'EMPLOYEE',
        code: 'EMP-007',
        first: 'Emma',
        last: 'Wilson',
        phone: '1234567896',
        designation: 'SEO Analyst',
        dept: 'Marketing',
        salary: { basic: 4200.00, allowances: 800.00, deductions: 250.00 }
      }
    ];

    const employeeIdsMap = {};

    for (const u of usersToSeed) {
      // Insert User
      const userRes = await client.query(
        'INSERT INTO users (email, password_hash, role, status) VALUES ($1, $2, $3, $4) RETURNING id',
        [u.email, passwordHash, u.role, 'ACTIVE']
      );
      const userId = userRes.rows[0].id;

      // Insert Employee
      const empRes = await client.query(
        `INSERT INTO employees (user_id, employee_code, first_name, last_name, phone, address, date_of_birth, department_id, designation, joining_date, employment_status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
        [
          userId,
          u.code,
          u.first,
          u.last,
          u.phone,
          '123 Office Street, Tech City',
          '1990-01-01',
          deptMap[u.dept],
          u.designation,
          '2025-01-01',
          'FULL_TIME'
        ]
      );
      const empId = empRes.rows[0].id;
      employeeIdsMap[u.email] = { empId, userId };

      // Insert Salary Structure
      const basic = u.salary.basic;
      const allowances = u.salary.allowances;
      const deductions = u.salary.deductions;
      const gross = basic + allowances;
      const net = gross - deductions;

      await client.query(
        `INSERT INTO salary_structures (employee_id, basic_salary, allowances, deductions, gross_salary, net_salary, effective_from)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [empId, basic, allowances, deductions, gross, net, '2025-01-01']
      );
    }

    // 5. Seed Attendance Records for the last 5 weekdays
    console.log('Seeding attendance records...');
    const today = new Date();
    const weekdays = [];
    let checkDate = new Date();
    while (weekdays.length < 5) {
      checkDate.setDate(checkDate.getDate() - 1);
      const day = checkDate.getDay();
      if (day !== 0 && day !== 6) { // Skip Sunday & Saturday
        weekdays.push(new Date(checkDate));
      }
    }

    // Seed attendance for Alice, Bob, Charlie (EMP-003, EMP-004, EMP-005)
    const empEmails = ['alice@dayflow.com', 'bob@dayflow.com', 'charlie@dayflow.com'];
    for (const email of empEmails) {
      const { empId } = employeeIdsMap[email];
      for (const wDate of weekdays) {
        const dateStr = wDate.toISOString().split('T')[0];
        
        // Random check-in around 8:45 AM to 9:15 AM
        const checkInTime = new Date(wDate);
        checkInTime.setHours(9, Math.floor(Math.random() * 30) - 15, 0); // between 8:45 and 9:15
        
        // Random check-out around 5:30 PM to 6:15 PM
        const checkOutTime = new Date(wDate);
        checkOutTime.setHours(17, 30 + Math.floor(Math.random() * 45), 0); // between 5:30 PM and 6:15 PM

        const totalHours = ((checkOutTime - checkInTime) / (1000 * 60 * 60)).toFixed(2);

        await client.query(
          `INSERT INTO attendance (employee_id, attendance_date, check_in, check_out, status, total_hours)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [empId, dateStr, checkInTime, checkOutTime, 'PRESENT', totalHours]
        );
      }
    }

    // 6. Seed Leave Requests
    console.log('Seeding leave requests...');
    const leaveRecords = [
      {
        email: 'alice@dayflow.com',
        type: 'PAID',
        start: '2026-09-01',
        end: '2026-09-05',
        reason: 'Annual family vacation',
        status: 'PENDING'
      },
      {
        email: 'bob@dayflow.com',
        type: 'SICK',
        start: '2026-08-10',
        end: '2026-08-11',
        reason: 'High fever and cold',
        status: 'APPROVED',
        comment: 'Approved. Get well soon.',
        reviewer: 'hr@dayflow.com'
      },
      {
        email: 'charlie@dayflow.com',
        type: 'UNPAID',
        start: '2026-09-15',
        end: '2026-09-18',
        reason: 'Personal urgent business abroad',
        status: 'PENDING'
      }
    ];

    for (const lr of leaveRecords) {
      const { empId } = employeeIdsMap[lr.email];
      const leaveTypeId = leaveTypeMap[lr.type];
      
      let reviewerUserId = null;
      let reviewedAt = null;
      if (lr.reviewer) {
        reviewerUserId = employeeIdsMap[lr.reviewer].userId;
        reviewedAt = new Date();
      }

      await client.query(
        `INSERT INTO leave_requests (employee_id, leave_type_id, start_date, end_date, reason, status, admin_comment, reviewed_by, reviewed_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [empId, leaveTypeId, lr.start, lr.end, lr.reason, lr.status, lr.comment || null, reviewerUserId, reviewedAt]
      );
    }

    // Commit Transaction
    await client.query('COMMIT');
    console.log('Seeding completed successfully!');
    console.log('Credentials to test:');
    console.log('Admin login:  admin@dayflow.com / Password@123');
    console.log('HR login:     hr@dayflow.com    / Password@123');
    console.log('Employee log: alice@dayflow.com / Password@123');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Seeding failed. Transaction rolled back:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
