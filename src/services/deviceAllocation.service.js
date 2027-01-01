
const sequelize = require("../config/database");
const { QueryTypes } = require("sequelize");

const deviceAllocationRepository =
  require("../repositories/deviceAllocation.repository");

const deviceRequestRepository =
  require("../repositories/deviceRequest.repository");

const deviceRepository =
  require("../repositories/device.repository");

const AppError = require("../utils/AppError");
const transporter = require("../config/mailer");

class DeviceAllocationService {

  // Admin allocates a physical device against an approved request
  async allocateDevice(requestId, deviceId, adminId, notes) {

    if (!requestId || !deviceId) {
      throw new AppError(
        "Request ID and device ID are required",
        400
      );
    }

    if (
      notes !== undefined &&
      (typeof notes !== "string" || notes.length > 500)
    ) {
      throw new AppError(
        "Allocation notes must be a string of maximum 500 characters",
        400
      );
    }

    return await sequelize.transaction(async (transaction) => {

      // 1. Lock the request row
      const request = await deviceRequestRepository.findById(
        requestId,
        transaction,
        true
      );

      if (!request) {
        throw new AppError("Device request not found", 404);
      }

      // 2. Only approved requests can be allocated
      if (request.status !== "APPROVED") {
        throw new AppError(
          "Only approved requests can be allocated",
          400
        );
      }

      // 3. Verify requested physical device
      if (
        request.device_id &&
        String(request.device_id) !== String(deviceId)
      ) {
        throw new AppError(
          "This request is for a different physical device",
          400
        );
      }

      // 4. Check duplicate allocation
      const existingAllocation =
        await deviceAllocationRepository.findByRequestId(
          requestId,
          transaction
        );

      if (existingAllocation) {
        throw new AppError(
          "This request has already been allocated",
          409
        );
      }

      // 5. Lock physical device
      const device = await deviceRepository.findById(
        deviceId,
        transaction
      );

      if (!device) {
        throw new AppError("Device not found", 404);
      }

      // 6. Device must be available
      if (device.status !== "AVAILABLE") {
        throw new AppError(
          "Device is no longer available for allocation",
          409
        );
      }

      // 7. Verify model compatibility
      if (String(device.model_id) !== String(request.model_id)) {
        throw new AppError(
          "Selected device does not match the requested model",
          400
        );
      }

      // 8. Create allocation
      const allocation = await deviceAllocationRepository.create(
        {
          request_id: request.request_id,
          device_id: device.device_id,
          employee_id: request.employee_id,
          allocated_by: adminId,
          status: "ACTIVE",
          allocated_at: new Date(),
          active_device_id: device.device_id,
          allocation_notes: notes?.trim() || null
        },
        transaction
      );

      // 9. Update device status
      await deviceRepository.updateStatus(
        device.device_id,
        "ALLOCATED",
        transaction
      );

      return allocation;
    });
  }

  // Employee views their own allocations
  async getEmployeeAllocations(employeeId) {
    return await deviceAllocationRepository.findByEmployeeId(
      employeeId
    );
  }

  // Admin views active allocations
  async getActiveAllocations() {
    return await deviceAllocationRepository.findActiveAllocations();
  }

  // Admin views complete allocation history
  async getAllAllocationHistory() {
    return await deviceAllocationRepository.findAllHistory();
  }

  // Employee initiates device return
  async initiateReturn(employeeId, allocationId, returnNotes) {

    if (!allocationId) {
      throw new AppError("Allocation ID is required", 400);
    }

    if (
      returnNotes !== undefined &&
      (typeof returnNotes !== "string" || returnNotes.length > 500)
    ) {
      throw new AppError(
        "Return notes must be a string of maximum 500 characters",
        400
      );
    }

    // 1. Update allocation inside transaction
    const allocation = await sequelize.transaction(async (transaction) => {

      const existingAllocation =
        await deviceAllocationRepository.findByEmployeeAndId(
          employeeId,
          allocationId,
          transaction,
          true
        );

      if (!existingAllocation) {
        throw new AppError("Allocation not found", 404);
      }

      if (existingAllocation.status !== "ACTIVE") {
        throw new AppError(
          "Only active allocations can initiate a return",
          400
        );
      }

      await deviceAllocationRepository.update(
        allocationId,
        {
          status: "RETURN_PENDING",
          return_requested_at: new Date(),
          return_notes: returnNotes?.trim() || null
        },
        transaction
      );

      return await deviceAllocationRepository.findById(
        allocationId,
        transaction
      );
    });

    // 2. Send manager notification after transaction commits
    try {

      const [details] = await sequelize.query(
        `
        SELECT
          employee.employee_name,
          manager.employee_name AS manager_name,
          manager.email AS manager_email,
          device.serial_number,
          device.asset_tag,
          model.manufacturer,
          model.model_name
        FROM device_allocations allocation

        INNER JOIN employees employee
          ON employee.employee_id = allocation.employee_id

        INNER JOIN employees manager
          ON manager.employee_id = employee.manager_id

        INNER JOIN devices device
          ON device.device_id = allocation.device_id

        INNER JOIN device_models model
          ON model.model_id = device.model_id

        WHERE allocation.allocation_id = :allocationId
        `,
        {
          replacements: { allocationId },
          type: QueryTypes.SELECT
        }
      );

      if (details?.manager_email) {

        await transporter.sendMail({
          from: process.env.EMAIL_FROM,
          to: details.manager_email,
          subject: "IMS - Device Return Awaiting Your Confirmation",

          text: `
Hello ${details.manager_name},

${details.employee_name} has initiated a device return.

Device Information:

Manufacturer: ${details.manufacturer}
Model: ${details.model_name}
Serial Number: ${details.serial_number}
Asset Tag: ${details.asset_tag || "N/A"}

Return Notes:
${returnNotes || "No notes provided"}

Please log in to IMS and confirm physical receipt of the device.

Regards,
IMS Notifications
          `
        });

        console.log("Return notification email sent successfully.");

      } else {
        console.warn("Manager email address not found.");
      }

    } catch (error) {
      console.error(
        "Manager return email failed:",
        error.message
      );
    }

    return allocation;
  }

  // Manager views pending returns from direct reports
  async getPendingReturnsForManager(managerId) {
    return await deviceAllocationRepository
      .findPendingReturnsByManager(managerId);
  }

  // Manager confirms physical device return
  async confirmReturn(managerId, allocationId, deviceStatus) {

    if (!["AVAILABLE", "IN_REPAIR"].includes(deviceStatus)) {
      throw new AppError(
        "Device status must be AVAILABLE or IN_REPAIR",
        400
      );
    }

    return await sequelize.transaction(async (transaction) => {

      // 1. Lock allocation
      const allocation =
        await deviceAllocationRepository.findById(
          allocationId,
          transaction,
          true
        );

      if (!allocation) {
        throw new AppError("Allocation not found", 404);
      }

      if (allocation.status !== "RETURN_PENDING") {
        throw new AppError(
          "Allocation is not awaiting return confirmation",
          400
        );
      }

      // 2. Lock employee and verify manager relationship
      const [employee] = await sequelize.query(
        `
        SELECT employee_id, manager_id
        FROM employees
        WHERE employee_id = :employeeId
        FOR UPDATE
        `,
        {
          replacements: {
            employeeId: allocation.employee_id
          },
          type: QueryTypes.SELECT,
          transaction
        }
      );

      if (
        !employee ||
        String(employee.manager_id) !== String(managerId)
      ) {
        throw new AppError(
          "You are not authorized to confirm this return",
          403
        );
      }

      // 3. Lock physical device
      const device = await deviceRepository.findById(
        allocation.device_id,
        transaction
      );

      if (!device || device.status !== "ALLOCATED") {
        throw new AppError(
          "Device is not in the expected allocated state",
          409
        );
      }

      // 4. Update allocation
      await deviceAllocationRepository.update(
        allocationId,
        {
          status: "RETURNED",
          returned_at: new Date(),
          return_confirmed_by: managerId,
          active_device_id: null
        },
        transaction
      );

      // 5. Update inventory status
      await deviceRepository.updateStatus(
        device.device_id,
        deviceStatus,
        transaction
      );

      return await deviceAllocationRepository.findById(
        allocationId,
        transaction
      );
    });
  }
}

module.exports = new DeviceAllocationService();
