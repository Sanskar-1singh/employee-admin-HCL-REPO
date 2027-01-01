const express = require("express");

const deviceController = require("../controllers/device.controller");
const authenticate = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/authorize.middleware");

const router = express.Router();

router.use(authenticate);

router.post("/", authorize("ADMIN"), deviceController.createDevice);
router.get("/", deviceController.getAllDevices);
router.get("/status/:status", deviceController.getDevicesByStatus);
router.get("/:id", deviceController.getDeviceById);
router.put("/:id", authorize("ADMIN"), deviceController.updateDevice);
router.delete("/:id", authorize("ADMIN"), deviceController.deleteDevice);

module.exports = router;