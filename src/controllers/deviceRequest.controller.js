
const deviceRequestService = require("../services/deviceRequest.service");

class DeviceRequestController {

  async createRequest(req, res, next) {
    try {
      const request = await deviceRequestService.createRequest(
        req.user.employeeId,
        req.body
      );

      res.status(201).json({
        success: true,
        message: "Device request created successfully",
        data: request
      });
    } catch (error) {
      next(error);
    }
  }

  async getMyRequests(req, res, next) {
    try {
      const requests = await deviceRequestService.getMyRequests(
        req.user.employeeId
      );

      res.status(200).json({
        success: true,
        message: "Device requests retrieved successfully",
        data: requests
      });
    } catch (error) {
      next(error);
    }
  }

  async cancelRequest(req, res, next) {
    try {
      const result = await deviceRequestService.cancelRequest(
        req.user.employeeId,
        req.params.requestId
      );

      res.status(200).json({
        success: true,
        ...result
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DeviceRequestController();
