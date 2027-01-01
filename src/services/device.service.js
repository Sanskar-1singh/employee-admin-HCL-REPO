const deviceRepository = require("../repositories/device.repository");
const deviceModelRepository = require("../repositories/deviceModel.repository");
const AppError = require("../utils/AppError");

class DeviceService {
  async createDevice(data) {
    const model = await deviceModelRepository.findById(data.model_id);

    if (!model) {
      throw new AppError("Device model not found", 404);
    }

    if (!model.is_active) {
      throw new AppError("Cannot register a device under an inactive model", 400);
    }

    const existingSerial = await deviceRepository.findBySerialNumber(
      data.serial_number
    );

    if (existingSerial) {
      throw new AppError("Serial number already exists", 409);
    }

    if (data.asset_tag) {
      const existingAssetTag = await deviceRepository.findByAssetTag(
        data.asset_tag
      );

      if (existingAssetTag) {
        throw new AppError("Asset tag already exists", 409);
      }
    }

    return await deviceRepository.create(data);
  }

  async getAllDevices() {
    return await deviceRepository.findAll();
  }

  async getDeviceById(deviceId) {
    const device = await deviceRepository.findById(deviceId);

    if (!device) {
      throw new AppError("Device not found", 404);
    }

    return device;
  }

  async getDevicesByStatus(status) {
    const allowedStatuses = [
      "AVAILABLE",
      "ALLOCATED",
      "IN_REPAIR",
      "RETIRED"
    ];

    if (!allowedStatuses.includes(status)) {
      throw new AppError("Invalid device status", 400);
    }

    return await deviceRepository.findByStatus(status);
  }

  async updateDevice(deviceId, data) {
    const device = await this.getDeviceById(deviceId);

    if (data.model_id !== undefined) {
      const model = await deviceModelRepository.findById(data.model_id);

      if (!model) {
        throw new AppError("Device model not found", 404);
      }

      if (!model.is_active) {
        throw new AppError("Cannot assign device to an inactive model", 400);
      }
    }

    if (
      data.serial_number &&
      data.serial_number !== device.serial_number
    ) {
      const existing = await deviceRepository.findBySerialNumber(
        data.serial_number
      );

      if (existing) {
        throw new AppError("Serial number already exists", 409);
      }
    }

    if (
      data.asset_tag &&
      data.asset_tag !== device.asset_tag
    ) {
      const existing = await deviceRepository.findByAssetTag(data.asset_tag);

      if (existing) {
        throw new AppError("Asset tag already exists", 409);
      }
    }

    // Status is intentionally not accepted here.
    delete data.status;

    await deviceRepository.update(deviceId, data);

    return await this.getDeviceById(deviceId);
  }

  async deleteDevice(deviceId) {
    const device = await this.getDeviceById(deviceId);

    if (device.status === "ALLOCATED") {
      throw new AppError("Allocated devices cannot be deleted", 400);
    }

    await deviceRepository.delete(deviceId);

    return { message: "Device deleted successfully" };
  }
}

module.exports = new DeviceService();