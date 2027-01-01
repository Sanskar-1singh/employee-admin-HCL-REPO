const DeviceModel = require("../models/DeviceModel");

class DeviceModelRepository {
  async create(data) {
    return await DeviceModel.create(data);
  }

  async findAll() {
    return await DeviceModel.findAll({
      order: [["model_id", "DESC"]]
    });
  }

  async findById(modelId) {
    return await DeviceModel.findByPk(modelId);
  }

  async findByCategory(categoryId) {
    return await DeviceModel.findAll({
      where: { category_id: categoryId },
      order: [["model_id", "DESC"]]
    });
  }

  async findDuplicate(categoryId, manufacturer, modelName) {
    return await DeviceModel.findOne({
      where: {
        category_id: categoryId,
        manufacturer,
        model_name: modelName
      }
    });
  }

  async update(modelId, data) {
    const [updatedCount] = await DeviceModel.update(data, {
      where: { model_id: modelId }
    });

    return updatedCount;
  }

  async delete(modelId) {
    return await DeviceModel.destroy({
      where: { model_id: modelId }
    });
  }
}

module.exports = new DeviceModelRepository();