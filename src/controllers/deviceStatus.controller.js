const deviceStatusService = require("../services/deviceStatus.service");

class DeviceStatusController {
  async updateDeviceStatus(req, res, next) {
    try {
      const { status, reason } = req.body;

      const result = await deviceStatusService.updateDeviceStatus(
        req.params.deviceId,
        status,
        req.user.employeeId,
        reason
      );

      res.status(200).json({
        success: true,
        message: "Device status updated successfully",
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async getDeviceStatusHistory(req, res, next) {
    try {
      const history = await deviceStatusService.getDeviceStatusHistory(
        req.params.deviceId
      );

      res.status(200).json({
        success: true,
        data: history
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DeviceStatusController();