const express = require("express");

const deviceModelController = require("../controllers/deviceModel.controller");
const authenticate = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/authorize.middleware");

const router = express.Router();

router.use(authenticate);

router.post("/", authorize("ADMIN"), deviceModelController.createModel);
router.get("/", deviceModelController.getAllModels);
router.get("/category/:categoryId", deviceModelController.getModelsByCategory);
router.get("/:id", deviceModelController.getModelById);
router.put("/:id", authorize("ADMIN"), deviceModelController.updateModel);
router.delete("/:id", authorize("ADMIN"), deviceModelController.deleteModel);

module.exports = router;