
const deviceRepository = require("../repositories/device.repository");
const deviceModelRepository = require("../repositories/deviceModel.repository");
const AppError = require("../utils/AppError");
const handleDatabaseError = require("../utils/databaseErrorHandler");

class DeviceService {

  async createDevice(data) {
    try {
      const model = await deviceModelRepository.findById(data.model_id);

      if (!model) {
        throw new AppError("Device model not found", 404);
      }

      if (!model.is_active) {
        throw new AppError(
          "Cannot register a device under an inactive model",
          400
        );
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

    } catch (error) {
      handleDatabaseError(error, "Device");
    }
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
    try {
      const device = await this.getDeviceById(deviceId);

      const allowedFields = [
        "model_id",
        "serial_number",
        "asset_tag",
        "purchase_date",
        "warranty_expiry",
        "condition",
        "notes"
      ];

      const invalidFields = Object.keys(data).filter(
        field => !allowedFields.includes(field)
      );

      if (invalidFields.length > 0) {
        throw new AppError(
          `Invalid update fields: ${invalidFields.join(", ")}`,
          400
        );
      }

      if (Object.keys(data).length === 0) {
        throw new AppError(
          "At least one field is required for update",
          400
        );
      }

      if (data.model_id !== undefined) {
        const model = await deviceModelRepository.findById(data.model_id);

        if (!model) {
          throw new AppError("Device model not found", 404);
        }

        if (!model.is_active) {
          throw new AppError(
            "Cannot assign device to an inactive model",
            400
          );
        }
      }

      if (
        data.serial_number !== undefined &&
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
        data.asset_tag !== undefined &&
        data.asset_tag !== null &&
        data.asset_tag !== device.asset_tag
      ) {
        const existing = await deviceRepository.findByAssetTag(
          data.asset_tag
        );

        if (existing) {
          throw new AppError("Asset tag already exists", 409);
        }
      }

      await deviceRepository.update(deviceId, { ...data });

      return await this.getDeviceById(deviceId);

    } catch (error) {
      handleDatabaseError(error, "Device");
    }
  }

  async deleteDevice(deviceId) {
    try {
      const device = await this.getDeviceById(deviceId);

      if (device.status === "ALLOCATED") {
        throw new AppError(
          "Allocated devices cannot be deleted",
          400
        );
      }

      await deviceRepository.delete(deviceId);

      return {
        message: "Device deleted successfully"
      };

    } catch (error) {
      handleDatabaseError(error, "Device");
    }
  }
}

module.exports = new DeviceService();
