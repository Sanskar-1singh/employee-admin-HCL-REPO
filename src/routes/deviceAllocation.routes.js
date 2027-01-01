
const express = require("express");

const router = express.Router();

const deviceAllocationController =
  require("../controllers/deviceAllocation.controller");

const authMiddleware = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/authorize.middleware");

// All allocation routes require authentication
router.use(authMiddleware);

// Admin allocates a physical device
router.post(
  "/",
  authorize("ADMIN"),
  deviceAllocationController.allocateDevice
);

// Employee views their own allocations
router.get(
  "/my-allocations",
  deviceAllocationController.getMyAllocations
);

// Admin views all active allocations
router.get(
  "/active",
  authorize("ADMIN"),
  deviceAllocationController.getActiveAllocations
);

router.get(
  "/history",
  authorize("ADMIN"),
  deviceAllocationController.getAllAllocationHistory
);

router.patch(
  "/:allocationId/return",
  deviceAllocationController.initiateReturn
);

router.get(
  "/manager/pending-returns",
  deviceAllocationController.getPendingReturns
);

router.patch(
  "/manager/:allocationId/confirm-return",
  deviceAllocationController.confirmReturn
);

module.exports = router;
