
const express = require("express");

const deviceRequestController = require("../controllers/deviceRequest.controller");
const authenticate = require("../middlewares/auth.middleware");

const router = express.Router();

// Every device request endpoint requires authentication.
router.use(authenticate);

// Employee creates a device request.
router.post(
  "/",
  deviceRequestController.createRequest
);

// Employee views their own requests.
router.get(
  "/my-requests",
  deviceRequestController.getMyRequests
);

// Employee cancels their own pending request.
router.patch(
  "/:requestId/cancel",
  deviceRequestController.cancelRequest
);

module.exports = router;
 