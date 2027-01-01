
const sequelize = require("../config/database");
const { QueryTypes } = require("sequelize");

const deviceRequestRepository =
  require("../repositories/deviceRequest.repository");

const deviceRepository =
  require("../repositories/device.repository");

const deviceModelRepository =
  require("../repositories/deviceModel.repository");

const transporter = require("../config/mailer");

const AppError = require("../utils/AppError");

class DeviceRequestService {

  // Employee creates a device request
  async createRequest(employeeId, data) {

    const { model_id, device_id, request_reason } = data;

    // 1. Validate request input
    if (!model_id && !device_id) {
      throw new AppError(
        "Either model_id or device_id is required",
        400
      );
    }

    if (
      typeof request_reason !== "string" ||
      !request_reason.trim()
    ) {
      throw new AppError("Request reason is required", 400);
    }

    if (request_reason.trim().length > 500) {
      throw new AppError(
        "Request reason cannot exceed 500 characters",
        400
      );
    }

    // 2. Read employee and manager details
    const [employees] = await sequelize.query(
      `
      SELECT
        employee.employee_id,
        employee.employee_name,
        employee.manager_id,
        employee.status,
        manager.employee_name AS manager_name,
        manager.email AS manager_email
      FROM employees employee
      LEFT JOIN employees manager
        ON manager.employee_id = employee.manager_id
      WHERE employee.employee_id = :employeeId
      `,
      {
        replacements: { employeeId }
      }
    );

    if (!employees.length) {
      throw new AppError("Employee not found", 404);
    }

    const employee = employees[0];

    if (!employee.manager_id) {
      throw new AppError(
        "Employee does not have an assigned manager",
        400
      );
    }

    if (
      employee.status &&
      employee.status !== "ACTIVE"
    ) {
      throw new AppError(
        "Inactive employees cannot request devices",
        403
      );
    }

    let selectedDevice = null;

    // 3. Validate model when supplied
    if (model_id) {
      const model = await deviceModelRepository.findById(model_id);

      if (!model) {
        throw new AppError("Device model not found", 404);
      }

      if (!model.is_active) {
        throw new AppError(
          "Requested device model is inactive",
          400
        );
      }
    }

    // 4. Validate physical device when supplied
    if (device_id) {
      selectedDevice = await deviceRepository.findById(device_id);

      if (!selectedDevice) {
        throw new AppError("Device not found", 404);
      }

      if (selectedDevice.status !== "AVAILABLE") {
        throw new AppError(
          "Selected device is not available",
          409
        );
      }

      if (
        model_id &&
        String(selectedDevice.model_id) !== String(model_id)
      ) {
        throw new AppError(
          "Selected device does not belong to the requested model",
          400
        );
      }

      if (!model_id) {
        const model = await deviceModelRepository.findById(
          selectedDevice.model_id
        );

        if (!model || !model.is_active) {
          throw new AppError(
            "Device model is not active",
            400
          );
        }
      }
    }

    // 5. Create request in database
    const request = await deviceRequestRepository.create({
      employee_id: employeeId,
      manager_id: employee.manager_id,
      model_id: model_id || selectedDevice.model_id,
      device_id: device_id || null,
      request_reason: request_reason.trim(),
      status: "PENDING"
    });

    // 6. Send email to manager after request creation
    try {

      if (employee.manager_email) {

        await transporter.sendMail({
          from: process.env.EMAIL_FROM,
          to: employee.manager_email,

          subject: "IMS - New Device Request Awaiting Approval",

          text: `
Hello ${employee.manager_name || "Manager"},

A new device request has been submitted by an employee.

Employee Information:

Employee Name: ${employee.employee_name}
Employee ID: ${employee.employee_id}

Request Information:

Request ID: ${request.request_id}
Model ID: ${request.model_id}
Device ID: ${request.device_id || "Not specified"}
Reason: ${request.request_reason}
Status: PENDING

Please log in to IMS to review and approve or reject this request.

Regards,
IMS Notifications
          `
        });

        console.log(
          "Device request notification email sent successfully."
        );

      } else {
        console.warn(
          "Manager email address not found. Request was still created."
        );
      }

    } catch (error) {
      console.error(
        "Device request email failed:",
        error.message
      );
    }

    return request;
  }

  // Get requests belonging to authenticated employee
  async getMyRequests(employeeId) {
    return await deviceRequestRepository.findByEmployeeId(employeeId);
  }

  // Employee cancels a pending request
  async cancelRequest(employeeId, requestId) {

    return await sequelize.transaction(async (transaction) => {

      const request = await deviceRequestRepository.findById(
        requestId,
        transaction,
        true
      );

      if (!request) {
        throw new AppError("Device request not found", 404);
      }

      if (String(request.employee_id) !== String(employeeId)) {
        throw new AppError(
          "You cannot cancel another employee's request",
          403
        );
      }

      if (request.status !== "PENDING") {
        throw new AppError(
          "Only pending requests can be cancelled",
          400
        );
      }

      await deviceRequestRepository.update(
        requestId,
        {
          status: "CANCELLED",
          updated_at: new Date()
        },
        transaction
      );

      return {
        message: "Device request cancelled successfully"
      };
    });
  }

  // Manager views pending requests
  async getPendingRequestsForManager(managerId) {
    return await deviceRequestRepository.findPendingByManager(
      managerId
    );
  }

  // Manager approves or rejects a request
  async decideRequest(managerId, requestId, decision, comments) {

    const allowedDecisions = ["APPROVED", "REJECTED"];

    if (!allowedDecisions.includes(decision)) {
      throw new AppError("Invalid manager decision", 400);
    }

    if (
      comments !== undefined &&
      (typeof comments !== "string" || comments.length > 500)
    ) {
      throw new AppError(
        "Comments must be a string of maximum 500 characters",
        400
      );
    }

    if (decision === "REJECTED" && !comments?.trim()) {
      throw new AppError(
        "A rejection reason is required",
        400
      );
    }

    return await sequelize.transaction(async (transaction) => {

      const request = await deviceRequestRepository.findById(
        requestId,
        transaction,
        true
      );

      if (!request) {
        throw new AppError("Device request not found", 404);
      }

      if (String(request.manager_id) !== String(managerId)) {
        throw new AppError(
          "You are not authorized to decide this request",
          403
        );
      }

      if (request.status !== "PENDING") {
        throw new AppError(
          "Only pending requests can be approved or rejected",
          400
        );
      }

      const decidedAt = new Date();

      await deviceRequestRepository.update(
        requestId,
        {
          status: decision,
          manager_comments: comments?.trim() || null,
          decided_at: decidedAt,
          updated_at: decidedAt
        },
        transaction
      );

      return {
        request_id: request.request_id,
        status: decision,
        manager_comments: comments?.trim() || null,
        decided_at: decidedAt
      };
    });
  }
}

module.exports = new DeviceRequestService();
