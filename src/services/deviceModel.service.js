
const deviceModelRepository = require(
  "../repositories/deviceModel.repository"
);

const deviceCategoryRepository = require(
  "../repositories/deviceCategory.repository"
);

const handleDatabaseError = require(
  "../utils/databaseErrorHandler"
);

const AppError = require("../utils/AppError");

class DeviceModelService {

  // Validate allowed request fields.
  validateFields(data, allowedFields) {
    const invalidFields = Object.keys(data).filter(
      field => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      throw new AppError(
        `Invalid fields: ${invalidFields.join(", ")}`,
        400
      );
    }
  }

  // Validate string fields.
  validateString(
    value,
    fieldName,
    maxLength,
    required = false,
    allowEmpty = false
  ) {
    if (value === undefined || value === null) {
      if (required) {
        throw new AppError(`${fieldName} is required`, 400);
      }
      return;
    }

    if (typeof value !== "string") {
      throw new AppError(
        `${fieldName} must be a string`,
        400
      );
    }

    if (!allowEmpty && !value.trim()) {
      throw new AppError(
        `${fieldName} cannot be empty`,
        400
      );
    }

    if (value.length > maxLength) {
      throw new AppError(
        `${fieldName} cannot exceed ${maxLength} characters`,
        400
      );
    }
  }

  // Validate category ID.
  validateCategoryId(categoryId) {
    if (
      categoryId === undefined ||
      categoryId === null ||
      !/^[1-9]\d*$/.test(String(categoryId))
    ) {
      throw new AppError(
        "A valid category_id is required",
        400
      );
    }
  }

  // Validate boolean fields.
  validateBoolean(value, fieldName) {
    if (
      value !== undefined &&
      typeof value !== "boolean"
    ) {
      throw new AppError(
        `${fieldName} must be a boolean`,
        400
      );
    }
  }

  // Verify category exists and is active.
  async validateCategory(categoryId) {
    const category =
      await deviceCategoryRepository.findById(categoryId);

    if (!category) {
      throw new AppError(
        "Device category not found",
        404
      );
    }

    if (!category.is_active) {
      throw new AppError(
        "Cannot assign a model to an inactive category",
        400
      );
    }

    return category;
  }

  // Check duplicate model combination.
  async checkDuplicate(
    categoryId,
    manufacturer,
    modelName,
    excludeModelId = null
  ) {
    const existing =
      await deviceModelRepository.findDuplicate(
        categoryId,
        manufacturer,
        modelName
      );

    if (
      existing &&
      (
        excludeModelId === null ||
        String(existing.model_id) !== String(excludeModelId)
      )
    ) {
      throw new AppError(
        "Device model already exists in this category",
        409
      );
    }
  }

  // Create device model.
  async createModel(data) {
    try {
      this.validateFields(data, [
        "category_id",
        "manufacturer",
        "model_name",
        "model_number",
        "description",
        "is_active"
      ]);

      this.validateCategoryId(data.category_id);

      this.validateString(
        data.manufacturer,
        "Manufacturer",
        100,
        true
      );

      this.validateString(
        data.model_name,
        "Model name",
        150,
        true
      );

      this.validateString(
        data.model_number,
        "Model number",
        100,
        false,
        true
      );

      this.validateString(
        data.description,
        "Description",
        500,
        false,
        true
      );

      this.validateBoolean(data.is_active, "is_active");

      await this.validateCategory(data.category_id);

      const manufacturer = data.manufacturer.trim();
      const modelName = data.model_name.trim();

      await this.checkDuplicate(
        data.category_id,
        manufacturer,
        modelName
      );

      return await deviceModelRepository.create({
        category_id: data.category_id,
        manufacturer,
        model_name: modelName,
        model_number: data.model_number?.trim() || null,
        description: data.description?.trim() || null,
        is_active: data.is_active ?? true
      });

    } catch (error) {
      handleDatabaseError(error, "Device model");
    }
  }

  // Get all device models.
  async getAllModels() {
    return await deviceModelRepository.findAll();
  }

  // Get device model by ID.
  async getModelById(modelId) {
    const model =
      await deviceModelRepository.findById(modelId);

    if (!model) {
      throw new AppError(
        "Device model not found",
        404
      );
    }

    return model;
  }

  // Get models belonging to a category.
  async getModelsByCategory(categoryId) {
    this.validateCategoryId(categoryId);

    const category =
      await deviceCategoryRepository.findById(categoryId);

    if (!category) {
      throw new AppError(
        "Device category not found",
        404
      );
    }

    return await deviceModelRepository.findByCategory(
      categoryId
    );
  }

  // Update device model.
  async updateModel(modelId, data) {
    try {
      const model = await this.getModelById(modelId);

      this.validateFields(data, [
        "category_id",
        "manufacturer",
        "model_name",
        "model_number",
        "description",
        "is_active"
      ]);

      if (Object.keys(data).length === 0) {
        throw new AppError(
          "At least one field is required for update",
          400
        );
      }

      if (data.category_id !== undefined) {
        this.validateCategoryId(data.category_id);

        await this.validateCategory(data.category_id);
      }

      // Manufacturer and model name are optional during partial updates.
      this.validateString(
        data.manufacturer,
        "Manufacturer",
        100
      );

      this.validateString(
        data.model_name,
        "Model name",
        150
      );

      this.validateString(
        data.model_number,
        "Model number",
        100,
        false,
        true
      );

      this.validateString(
        data.description,
        "Description",
        500,
        false,
        true
      );

      this.validateBoolean(data.is_active, "is_active");

      const categoryId =
        data.category_id ?? model.category_id;

      const manufacturer =
        data.manufacturer !== undefined
          ? data.manufacturer.trim()
          : model.manufacturer;

      const modelName =
        data.model_name !== undefined
          ? data.model_name.trim()
          : model.model_name;

      await this.checkDuplicate(
        categoryId,
        manufacturer,
        modelName,
        modelId
      );

      const updateData = {
        ...data
      };

      if (updateData.manufacturer !== undefined) {
        updateData.manufacturer = manufacturer;
      }

      if (updateData.model_name !== undefined) {
        updateData.model_name = modelName;
      }

      if (updateData.model_number !== undefined) {
        updateData.model_number =
          updateData.model_number?.trim() || null;
      }

      if (updateData.description !== undefined) {
        updateData.description =
          updateData.description?.trim() || null;
      }

      await deviceModelRepository.update(
        modelId,
        updateData
      );

      return await this.getModelById(modelId);

    } catch (error) {
      handleDatabaseError(error, "Device model");
    }
  }

  // Delete device model.
  async deleteModel(modelId) {
    try {
      await this.getModelById(modelId);

      await deviceModelRepository.delete(modelId);

      return {
        message: "Device model deleted successfully"
      };

    } catch (error) {
      handleDatabaseError(error, "Device model");
    }
  }
}

module.exports = new DeviceModelService();
