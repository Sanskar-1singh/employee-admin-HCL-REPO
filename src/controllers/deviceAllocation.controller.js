
const deviceAllocationService = require("../services/deviceAllocation.service");

class DeviceAllocationController {

  // Admin allocates a device to an employee
  async allocateDevice(req, res, next) {
    try {
      const { request_id, device_id, allocation_notes } = req.body;

      const allocation = await deviceAllocationService.allocateDevice(
        request_id,
        device_id,
        req.user.employeeId,
        allocation_notes
      );

      return res.status(201).json({
        success: true,
        message: "Device allocated successfully",
        data: allocation
      });

    } catch (error) {
      next(error);
    }
  }

  // Employee views their own allocations
  async getMyAllocations(req, res, next) {
    try {
      const allocations =
        await deviceAllocationService.getEmployeeAllocations(
          req.user.employeeId
        );

      return res.status(200).json({
        success: true,
        count: allocations.length,
        data: allocations
      });

    } catch (error) {
      next(error);
    }
  }

  // Admin views active allocations
  async getActiveAllocations(req, res, next) {
    try {
      const allocations =
        await deviceAllocationService.getActiveAllocations();

      return res.status(200).json({
        success: true,
        count: allocations.length,
        data: allocations
      });

    } catch (error) {
      next(error);
    }
  }


async getAllAllocationHistory(req, res, next) {
  try {
    const allocations =
      await deviceAllocationService.getAllAllocationHistory();

    return res.status(200).json({
      success: true,
      count: allocations.length,
      data: allocations
    });

  } catch (error) {
    next(error);
  }
}


async initiateReturn(req, res, next) {
  try {
    const { return_notes } = req.body;

    const allocation =
      await deviceAllocationService.initiateReturn(
        req.user.employeeId,
        req.params.allocationId,
        return_notes
      );

    return res.status(200).json({
      success: true,
      message: "Device return initiated successfully. Awaiting manager confirmation.",
      data: allocation
    });

  } catch (error) {
    next(error);
  }
}

async getPendingReturns(req, res, next) {
  try {
    const returns =
      await deviceAllocationService.getPendingReturnsForManager(
        req.user.employeeId
      );

    return res.status(200).json({
      success: true,
      count: returns.length,
      data: returns
    });
  } catch (error) {
    next(error);
  }
}

async confirmReturn(req, res, next) {
  try {
    const { device_status } = req.body;

    const allocation =
      await deviceAllocationService.confirmReturn(
        req.user.employeeId,
        req.params.allocationId,
        device_status
      );

    return res.status(200).json({
      success: true,
      message: "Device return confirmed successfully",
      data: allocation
    });
  } catch (error) {
    next(error);
  }
}


}

module.exports = new DeviceAllocationController();
