const db = require('../config/db');
const leaveRepository = require('../repositories/leaveRepository');
const notificationRepository = require('../repositories/notificationRepository');
const auditLogRepository = require('../repositories/auditLogRepository');
const userRepository = require('../repositories/userRepository');

class LeaveService {
  async getLeaveTypes() {
    return await leaveRepository.findLeaveTypes();
  }

  async applyLeave(employee, { leaveTypeId, startDate, endDate, reason }) {
    if (!employee) {
      throw new Error('Employee profile not found.');
    }

    // Basic date validation
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new Error('Invalid date parameters provided.');
    }

    if (end < start) {
      throw new Error('End date cannot be before start date.');
    }

    // Verify leave type exists
    const leaveType = await leaveRepository.findLeaveTypeById(leaveTypeId);
    if (!leaveType) {
      throw new Error('Invalid leave type selected.');
    }

    // Check for overlapping leaves
    const hasOverlap = await leaveRepository.checkOverlappingLeaves(employee.id, startDate, endDate);
    if (hasOverlap) {
      throw new Error('Overlapping leave request detected. You already have a pending or approved request for these dates.');
    }

    // Create request
    const request = await leaveRepository.createLeaveRequest({
      employeeId: employee.id,
      leaveTypeId,
      startDate,
      endDate,
      reason
    });

    // Create Audit Log
    await auditLogRepository.create(null, {
      userId: employee.user_id,
      action: 'LEAVE_APPLY',
      entityType: 'LEAVE_REQUESTS',
      entityId: request.id,
      metadata: { startDate, endDate, leaveTypeId, reason },
      ipAddress: null,
      userAgent: null
    });

    // Create Notifications for HR and ADMIN users
    const query = "SELECT id FROM users WHERE role IN ('HR', 'ADMIN') AND status = 'ACTIVE'";
    const hrUsersRes = await db.query(query);
    for (const row of hrUsersRes.rows) {
      await notificationRepository.create(null, {
        userId: row.id,
        title: 'New Leave Request',
        message: `Employee ${employee.first_name} ${employee.last_name} submitted a ${leaveType.name} leave request from ${startDate} to ${endDate}.`,
        type: 'LEAVE_REQUEST'
      });
    }

    return request;
  }

  async reviewLeave(reviewerUser, id, { status, adminComment }, ipAddress, userAgent) {
    if (status !== 'APPROVED' && status !== 'REJECTED') {
      throw new Error('Invalid status. Review must be either APPROVED or REJECTED.');
    }

    const request = await leaveRepository.findById(id);
    if (!request) {
      throw new Error('Leave request not found.');
    }

    if (request.status !== 'PENDING') {
      throw new Error('Leave request has already been reviewed.');
    }

    // Security Check: Employee cannot approve/review their own leave
    if (request.employee_user_id === reviewerUser.id) {
      throw new Error('Unauthorized. You cannot review or approve your own leave request.');
    }

    const action = status === 'APPROVED' ? 'LEAVE_APPROVE' : 'LEAVE_REJECT';

    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      // Update leave request status
      const updatedRequest = await leaveRepository.updateStatus(
        client,
        id,
        status,
        adminComment,
        reviewerUser.id
      );

      // Create Notification for the Employee
      await notificationRepository.create(client, {
        userId: request.employee_user_id,
        title: `Leave Request ${status.toLowerCase()}`,
        message: `Your ${request.leave_type_name} leave request from ${request.start_date.toISOString().split('T')[0]} to ${request.end_date.toISOString().split('T')[0]} has been ${status.toLowerCase()} by HR/Admin.`,
        type: 'LEAVE_STATUS'
      });

      // Create Audit Log
      await auditLogRepository.create(client, {
        userId: reviewerUser.id,
        action,
        entityType: 'LEAVE_REQUESTS',
        entityId: id,
        metadata: { adminComment, status, employeeId: request.employee_id },
        ipAddress,
        userAgent
      });

      await client.query('COMMIT');
      return updatedRequest;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getEmployeeLeaves(employeeId) {
    return await leaveRepository.findByEmployeeId(employeeId);
  }

  async getAllRequests({ status, departmentId, search, page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    const records = await leaveRepository.findAll({ status, departmentId, search, limit, offset });
    const total = await leaveRepository.countAll({ status, departmentId, search });
    return { records, total, page, limit };
  }
}

module.exports = new LeaveService();
