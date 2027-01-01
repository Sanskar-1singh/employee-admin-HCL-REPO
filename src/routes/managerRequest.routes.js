
const express = require("express");

const managerRequestController =
  require("../controllers/managerRequest.controller");

const authenticate = require("../middlewares/auth.middleware");

const router = express.Router();

router.use(authenticate);

// View requests assigned to this manager.
router.get(
  "/pending",
  managerRequestController.getPendingRequests
);

// Approve a pending request.
router.patch(
  "/:requestId/approve",
  managerRequestController.approveRequest
);

// Reject a pending request.
router.patch(
  "/:requestId/reject",
  managerRequestController.rejectRequest
);

module.exports = router;
