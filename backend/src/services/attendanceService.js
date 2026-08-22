const attendanceRepository = require('../repositories/attendanceRepository');
const auditLogRepository = require('../repositories/auditLogRepository');

class AttendanceService {
  async checkIn(employee, ipAddress, userAgent) {
    if (!employee) {
      throw new Error('Employee profile not found. Complete your profile registration.');
    }

    const todayStr = new Date().toISOString().split('T')[0];
    
    // Check if check-in exists
    const existing = await attendanceRepository.findByEmployeeIdAndDate(employee.id, todayStr);
    if (existing) {
      throw new Error('Duplicate check-in. You have already checked in today.');
    }

    const now = new Date();
    
    // Create attendance check-in
    const attendance = await attendanceRepository.createCheckIn({
      employeeId: employee.id,
      date: todayStr,
      checkInTime: now
    });

    // Create Audit Log
    await auditLogRepository.create(null, {
      userId: employee.user_id,
      action: 'ATTENDANCE_CHECK_IN',
      entityType: 'ATTENDANCE',
      entityId: attendance.id,
      metadata: { checkIn: now, date: todayStr },
      ipAddress,
      userAgent
    });

    return attendance;
  }

  async checkOut(employee, ipAddress, userAgent) {
    if (!employee) {
      throw new Error('Employee profile not found.');
    }

    const todayStr = new Date().toISOString().split('T')[0];

    // Find check-in
    const attendance = await attendanceRepository.findByEmployeeIdAndDate(employee.id, todayStr);
    if (!attendance) {
      throw new Error('Checkout failed. You must check in before checking out.');
    }

    if (attendance.check_out) {
      throw new Error('Duplicate checkout. You have already checked out today.');
    }

    const checkInTime = new Date(attendance.check_in);
    const checkOutTime = new Date();

    // Check bounds
    if (checkOutTime < checkInTime) {
      throw new Error('Invalid checkout time. Checkout cannot happen before check-in.');
    }

    // Calculate total hours
    const diffMs = checkOutTime - checkInTime;
    const totalHours = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));

    // Determine status based on duration (e.g. < 4 hours is HALF_DAY, else PRESENT)
    let status = 'PRESENT';
    if (totalHours < 4.0) {
      status = 'HALF_DAY';
    }

    // Update check-out
    const updatedAttendance = await attendanceRepository.updateCheckOut(
      attendance.id,
      checkOutTime,
      totalHours,
      status
    );

    // Create Audit Log
    await auditLogRepository.create(null, {
      userId: employee.user_id,
      action: 'ATTENDANCE_CHECK_OUT',
      entityType: 'ATTENDANCE',
      entityId: attendance.id,
      metadata: { checkIn: checkInTime, checkOut: checkOutTime, totalHours, status },
      ipAddress,
      userAgent
    });

    return updatedAttendance;
  }

  async getTodayStatus(employeeId) {
    const todayStr = new Date().toISOString().split('T')[0];
    const attendance = await attendanceRepository.findByEmployeeIdAndDate(employeeId, todayStr);
    
    if (!attendance) {
      return { checkedIn: false, checkedOut: false, record: null };
    }

    return {
      checkedIn: true,
      checkedOut: !!attendance.check_out,
      record: attendance
    };
  }

  async getEmployeeHistory(employeeId, limit = 20, offset = 0) {
    const records = await attendanceRepository.findHistoryByEmployeeId(employeeId, { limit, offset });
    const total = await attendanceRepository.countHistoryByEmployeeId(employeeId);
    return { records, total };
  }

  async getAllAttendance({ date, departmentId, search, page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    const records = await attendanceRepository.findAll({ date, departmentId, search, limit, offset });
    const total = await attendanceRepository.countAll({ date, departmentId, search });
    return { records, total, page, limit };
  }
}

module.exports = new AttendanceService();
