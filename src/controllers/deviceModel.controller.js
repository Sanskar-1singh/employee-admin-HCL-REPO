const deviceModelService = require("../services/deviceModel.service");

class DeviceModelController {
  async createModel(req, res, next) {
    try {
      const model = await deviceModelService.createModel(req.body);

      res.status(201).json({
        success: true,
        message: "Device model created successfully",
        data: model
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllModels(req, res, next) {
    try {
      const models = await deviceModelService.getAllModels();

      res.status(200).json({
        success: true,
        data: models
      });
    } catch (error) {
      next(error);
    }
  }

  async getModelById(req, res, next) {
    try {
      const model = await deviceModelService.getModelById(req.params.id);

      res.status(200).json({
        success: true,
        data: model
      });
    } catch (error) {
      next(error);
    }
  }

  async getModelsByCategory(req, res, next) {
    try {
      const models = await deviceModelService.getModelsByCategory(
        req.params.categoryId
      );

      res.status(200).json({
        success: true,
        data: models
      });
    } catch (error) {
      next(error);
    }
  }

  async updateModel(req, res, next) {
    try {
      const model = await deviceModelService.updateModel(
        req.params.id,
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Device model updated successfully",
        data: model
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteModel(req, res, next) {
    try {
      const result = await deviceModelService.deleteModel(req.params.id);

      res.status(200).json({
        success: true,
        ...result
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DeviceModelController();