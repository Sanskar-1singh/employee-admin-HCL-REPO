const deviceModelRepository = require("../repositories/deviceModel.repository");
const deviceCategoryRepository = require("../repositories/deviceCategory.repository");
const AppError = require("../utils/AppError");

class DeviceModelService {
  async createModel(data) {
    const category = await deviceCategoryRepository.findById(data.category_id);

    if (!category) {
      throw new AppError("Device category not found", 404);
    }

    if (!category.is_active) {
      throw new AppError("Cannot add model to an inactive category", 400);
    }

    const existing = await deviceModelRepository.findDuplicate(
      data.category_id,
      data.manufacturer,
      data.model_name
    );

    if (existing) {
      throw new AppError("Device model already exists in this category", 409);
    }

    return await deviceModelRepository.create(data);
  }

  async getAllModels() {
    return await deviceModelRepository.findAll();
  }

  async getModelById(modelId) {
    const model = await deviceModelRepository.findById(modelId);

    if (!model) {
      throw new AppError("Device model not found", 404);
    }

    return model;
  }

  async getModelsByCategory(categoryId) {
    const category = await deviceCategoryRepository.findById(categoryId);

    if (!category) {
      throw new AppError("Device category not found", 404);
    }

    return await deviceModelRepository.findByCategory(categoryId);
  }

  async updateModel(modelId, data) {
    const model = await this.getModelById(modelId);

    if (data.category_id !== undefined) {
      const category = await deviceCategoryRepository.findById(data.category_id);

      if (!category) {
        throw new AppError("Device category not found", 404);
      }

      if (!category.is_active) {
        throw new AppError("Cannot assign model to an inactive category", 400);
      }
    }

    const categoryId = data.category_id ?? model.category_id;
    const manufacturer = data.manufacturer ?? model.manufacturer;
    const modelName = data.model_name ?? model.model_name;

    const existing = await deviceModelRepository.findDuplicate(
      categoryId,
      manufacturer,
      modelName
    );

    if (existing && String(existing.model_id) !== String(modelId)) {
      throw new AppError("Device model already exists in this category", 409);
    }

    await deviceModelRepository.update(modelId, data);

    return await this.getModelById(modelId);
  }

  async deleteModel(modelId) {
    await this.getModelById(modelId);

    await deviceModelRepository.delete(modelId);

    return { message: "Device model deleted successfully" };
  }
}

module.exports = new DeviceModelService();