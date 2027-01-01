const express = require("express");

const deviceStatusController = require("../controllers/deviceStatus.controller");
const authenticate = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/authorize.middleware");

const router = express.Router();

router.use(authenticate);

router.patch(
  "/:deviceId",
  authorize("ADMIN"),
  deviceStatusController.updateDeviceStatus
);

router.get(
  "/:deviceId/history",
  authorize("ADMIN"),
  deviceStatusController.getDeviceStatusHistory
);

module.exports = router;