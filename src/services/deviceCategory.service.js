
const deviceCategoryRepository = require(
  "../repositories/deviceCategory.repository"
);

const handleDatabaseError = require(
  "../utils/databaseErrorHandler"
);

const AppError = require("../utils/AppError");

class DeviceCategoryService {

  // Create category
  async createCategory(categoryData) {
    try {
      const allowedFields = [
        "category_name",
        "description",
        "is_active"
      ];

      const invalidFields = Object.keys(categoryData).filter(
        field => !allowedFields.includes(field)
      );

      if (invalidFields.length > 0) {
        throw new AppError(
          `Invalid fields: ${invalidFields.join(", ")}`,
          400
        );
      }

      const categoryName = categoryData.category_name;

      if (
        typeof categoryName !== "string" ||
        !categoryName.trim()
      ) {
        throw new AppError(
          "Category name is required",
          400
        );
      }

      if (categoryName.trim().length > 100) {
        throw new AppError(
          "Category name cannot exceed 100 characters",
          400
        );
      }

      if (
        categoryData.description !== undefined &&
        categoryData.description !== null &&
        (
          typeof categoryData.description !== "string" ||
          categoryData.description.length > 500
        )
      ) {
        throw new AppError(
          "Description must be a string of maximum 500 characters",
          400
        );
      }

      if (
        categoryData.is_active !== undefined &&
        typeof categoryData.is_active !== "boolean"
      ) {
        throw new AppError(
          "is_active must be a boolean",
          400
        );
      }

      const existingCategory =
        await deviceCategoryRepository.findByName(
          categoryName.trim()
        );

      if (existingCategory) {
        throw new AppError(
          "Device category already exists",
          409
        );
      }

      return await deviceCategoryRepository.create({
        category_name: categoryName.trim(),
        description: categoryData.description?.trim() ?? null,
        is_active: categoryData.is_active ?? true
      });

    } catch (error) {
      handleDatabaseError(error, "Device category");
    }
  }

  // Get all categories
  async getAllCategories() {
    return await deviceCategoryRepository.findAll();
  }

  // Get category by ID
  async getCategoryById(categoryId) {
    const category =
      await deviceCategoryRepository.findById(categoryId);

    if (!category) {
      throw new AppError(
        "Device category not found",
        404
      );
    }

    return category;
  }

  // Update category
  async updateCategory(categoryId, updateData) {
    try {
      const category = await this.getCategoryById(categoryId);

      const allowedFields = [
        "category_name",
        "description",
        "is_active"
      ];

      const invalidFields = Object.keys(updateData).filter(
        field => !allowedFields.includes(field)
      );

      if (invalidFields.length > 0) {
        throw new AppError(
          `Invalid update fields: ${invalidFields.join(", ")}`,
          400
        );
      }

      if (Object.keys(updateData).length === 0) {
        throw new AppError(
          "At least one field is required for update",
          400
        );
      }

      const data = { ...updateData };

      if (data.category_name !== undefined) {
        if (
          typeof data.category_name !== "string" ||
          !data.category_name.trim()
        ) {
          throw new AppError(
            "Category name cannot be empty",
            400
          );
        }

        data.category_name = data.category_name.trim();

        if (data.category_name.length > 100) {
          throw new AppError(
            "Category name cannot exceed 100 characters",
            400
          );
        }

        const existingCategory =
          await deviceCategoryRepository.findByName(
            data.category_name
          );

        if (
          existingCategory &&
          String(existingCategory.category_id) !== String(categoryId)
        ) {
          throw new AppError(
            "Device category name already exists",
            409
          );
        }
      }

      if (
        data.description !== undefined &&
        data.description !== null
      ) {
        if (
          typeof data.description !== "string" ||
          data.description.length > 500
        ) {
          throw new AppError(
            "Description must be a string of maximum 500 characters",
            400
          );
        }

        data.description = data.description.trim();
      }

      if (
        data.is_active !== undefined &&
        typeof data.is_active !== "boolean"
      ) {
        throw new AppError(
          "is_active must be a boolean",
          400
        );
      }

      await deviceCategoryRepository.update(
        categoryId,
        data
      );

      return await this.getCategoryById(categoryId);

    } catch (error) {
      handleDatabaseError(error, "Device category");
    }
  }

  // Delete category
  async deleteCategory(categoryId) {
    try {
      const category = await this.getCategoryById(categoryId);

      await deviceCategoryRepository.delete(categoryId);

      return {
        message: "Device category deleted successfully",
        category
      };

    } catch (error) {
      handleDatabaseError(error, "Device category");
    }
  }
}

module.exports = new DeviceCategoryService();
