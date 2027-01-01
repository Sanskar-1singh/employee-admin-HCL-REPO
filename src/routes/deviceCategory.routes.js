const express = require("express");

const deviceCategoryController = require(
    "../controllers/deviceCategory.controller"
);

const authenticate = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/authorize.middleware");

const router = express.Router();

router.use(authenticate);

router.post(
    "/",
    authorize("ADMIN"),
    deviceCategoryController.createCategory
);

router.get(
    "/",
    deviceCategoryController.getAllCategories
);

router.get(
    "/:id",
    deviceCategoryController.getCategoryById
);

router.put(
    "/:id",
    authorize("ADMIN"),
    deviceCategoryController.updateCategory
);

router.delete(
    "/:id",
    authorize("ADMIN"),
    deviceCategoryController.deleteCategory
);

module.exports = router;