const db = require('../config/db');
const attendanceRepository = require('../repositories/attendanceRepository');
const leaveRepository = require('../repositories/leaveRepository');
const notificationRepository = require('../repositories/notificationRepository');
const auditLogRepository = require('../repositories/auditLogRepository');

class DashboardService {
  async getEmployeeDashboard(employee) {
    if (!employee) {
      throw new Error('Employee profile not found.');
    }

    const todayStr = new Date().toISOString().split('T')[0];

    // 1. Fetch check-in/out status for today
    const attendance = await attendanceRepository.findByEmployeeIdAndDate(employee.id, todayStr);

    // 2. Fetch leave counts for this employee
    const leavesRes = await db.query(
      `SELECT status, COUNT(*) as count
       FROM leave_requests
       WHERE employee_id = $1
       GROUP BY status`,
      [employee.id]
    );

    let pendingLeaves = 0;
    let approvedLeaves = 0;
    let rejectedLeaves = 0;

    leavesRes.rows.forEach(r => {
      if (r.status === 'PENDING') pendingLeaves = parseInt(r.count, 10);
      if (r.status === 'APPROVED') approvedLeaves = parseInt(r.count, 10);
      if (r.status === 'REJECTED') rejectedLeaves = parseInt(r.count, 10);
    });

    // 3. Fetch recent attendance logs (last 5)
    const recentAttendance = await db.query(
      `SELECT * FROM attendance
       WHERE employee_id = $1
       ORDER BY attendance_date DESC
       LIMIT 5`,
      [employee.id]
    );

    // 4. Fetch recent notifications (last 5)
    const notifications = await notificationRepository.findByUserId(employee.user_id, 5);

    // 5. Unread notifications count
    const unreadCountRes = await db.query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND is_read = FALSE',
      [employee.user_id]
    );
    const unreadNotifications = parseInt(unreadCountRes.rows[0].count, 10);

    return {
      todayAttendance: attendance ? {
        checkIn: attendance.check_in,
        checkOut: attendance.check_out,
        status: attendance.status,
        totalHours: attendance.total_hours
      } : null,
      leavesSummary: {
        pending: pendingLeaves,
        approved: approvedLeaves,
        rejected: rejectedLeaves,
        total: pendingLeaves + approvedLeaves + rejectedLeaves
      },
      recentAttendance: recentAttendance.rows,
      recentNotifications: notifications,
      unreadNotifications
    };
  }

  async getAdminDashboard() {
    const todayStr = new Date().toISOString().split('T')[0];

    // 1. Total active employees
    const totalEmpRes = await db.query(
      `SELECT COUNT(*) as count FROM employees e
       JOIN users u ON e.user_id = u.id
       WHERE u.status = 'ACTIVE'`
    );
    const totalEmployees = parseInt(totalEmpRes.rows[0].count, 10);

    // 2. Checked in today
    const presentTodayRes = await db.query(
      'SELECT COUNT(*) as count FROM attendance WHERE attendance_date = $1',
      [todayStr]
    );
    const presentToday = parseInt(presentTodayRes.rows[0].count, 10);

    // 3. On leave today
    const leaveTodayRes = await db.query(
      `SELECT COUNT(DISTINCT employee_id) as count
       FROM leave_requests
       WHERE status = 'APPROVED' AND $1 >= start_date AND $1 <= end_date`,
      [todayStr]
    );
    const onLeaveToday = parseInt(leaveTodayRes.rows[0].count, 10);

    // 4. Absent today
    const absentToday = Math.max(0, totalEmployees - presentToday - onLeaveToday);

    // 5. Pending leave requests count
    const pendingLeavesRes = await db.query(
      "SELECT COUNT(*) as count FROM leave_requests WHERE status = 'PENDING'"
    );
    const pendingLeaves = parseInt(pendingLeavesRes.rows[0].count, 10);

    // 6. Recent activities (audit logs)
    const recentLogs = await auditLogRepository.findAll({ limit: 8, offset: 0 });

    return {
      stats: {
        totalEmployees,
        presentToday,
        onLeaveToday,
        absentToday,
        pendingLeaves
      },
      recentActivities: recentLogs
    };
  }
}

module.exports = new DashboardService();
