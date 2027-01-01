
const deviceRequestService = require("../services/deviceRequest.service");

class ManagerRequestController {

  async getPendingRequests(req, res, next) {
    try {
      const requests =
        await deviceRequestService.getPendingRequestsForManager(
          req.user.employeeId
        );

      res.status(200).json({
        success: true,
        message: "Pending requests retrieved successfully",
        data: requests
      });
    } catch (error) {
      next(error);
    }
  }

  async approveRequest(req, res, next) {
    try {
      const result = await deviceRequestService.decideRequest(
        req.user.employeeId,
        req.params.requestId,
        "APPROVED",
        req.body.comments
      );

      res.status(200).json({
        success: true,
        message: "Device request approved successfully",
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async rejectRequest(req, res, next) {
    try {
      const result = await deviceRequestService.decideRequest(
        req.user.employeeId,
        req.params.requestId,
        "REJECTED",
        req.body.comments
      );

      res.status(200).json({
        success: true,
        message: "Device request rejected successfully",
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ManagerRequestController();
