const sequelize = require("../config/database");
const deviceRepository = require("../repositories/device.repository");
const deviceStatusHistoryRepository = require("../repositories/deviceStatusHistory.repository");
const AppError = require("../utils/AppError");

const ALLOWED_TRANSITIONS = {
  AVAILABLE: ["IN_REPAIR", "RETIRED"],
  IN_REPAIR: ["AVAILABLE", "RETIRED"],
  ALLOCATED: [],
  RETIRED: []
};

class DeviceStatusService {


    async updateDeviceStatus(deviceId, newStatus, adminId, reason) {
  const allowedStatuses = ["AVAILABLE", "IN_REPAIR", "RETIRED"];

  if (!allowedStatuses.includes(newStatus)) {
    throw new AppError("Invalid target device status", 400);
  }

  if (typeof reason !== "string" || !reason.trim()) {
    throw new AppError("A reason is required", 400);
  }

  return await sequelize.transaction(async (transaction) => {

    // Lock the device row before reading its current status.
    const device = await deviceRepository.findById(
      deviceId,
      transaction
    );

    if (!device) {
      throw new AppError("Device not found", 404);
    }

    const allowedNextStatuses = ALLOWED_TRANSITIONS[device.status];

    if (!allowedNextStatuses.includes(newStatus)) {
      throw new AppError(
        `Status transition from ${device.status} to ${newStatus} is not allowed`,
        400
      );
    }

    // Update the device status.
    await deviceRepository.updateStatus(
      deviceId,
      newStatus,
      transaction
    );

    // Record the status change in the same transaction.
    const history = await deviceStatusHistoryRepository.create(
      {
        device_id: deviceId,
        previous_status: device.status,
        new_status: newStatus,
        changed_by: adminId,
        reason: reason.trim()
      },
      transaction
    );

    return {
      device_id: deviceId,
      previous_status: device.status,
      new_status: newStatus,
      history
    };
  });
}
  async getDeviceStatusHistory(deviceId) {
    const device = await deviceRepository.findById(deviceId);

    if (!device) {
      throw new AppError("Device not found", 404);
    }

    return await deviceStatusHistoryRepository.findByDeviceId(deviceId);
  }
}

module.exports = new DeviceStatusService();