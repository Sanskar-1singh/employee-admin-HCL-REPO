const deviceService = require("../services/device.service");

class DeviceController {
  async createDevice(req, res, next) {
    try {
      const device = await deviceService.createDevice(req.body);

      res.status(201).json({
        success: true,
        message: "Device registered successfully",
        data: device
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllDevices(req, res, next) {
    try {
      const devices = await deviceService.getAllDevices();

      res.status(200).json({
        success: true,
        data: devices
      });
    } catch (error) {
      next(error);
    }
  }

  async getDeviceById(req, res, next) {
    try {
      const device = await deviceService.getDeviceById(req.params.id);

      res.status(200).json({
        success: true,
        data: device
      });
    } catch (error) {
      next(error);
    }
  }

  async getDevicesByStatus(req, res, next) {
    try {
      const devices = await deviceService.getDevicesByStatus(
        req.params.status
      );

      res.status(200).json({
        success: true,
        data: devices
      });
    } catch (error) {
      next(error);
    }
  }

  async updateDevice(req, res, next) {
    try {
      const device = await deviceService.updateDevice(
        req.params.id,
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Device updated successfully",
        data: device
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteDevice(req, res, next) {
    try {
      const result = await deviceService.deleteDevice(req.params.id);

      res.status(200).json({
        success: true,
        ...result
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DeviceController();