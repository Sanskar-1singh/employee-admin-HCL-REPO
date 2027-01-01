const deviceCategoryRepository = require(
    "../repositories/deviceCategory.repository"
);

const AppError = require("../utils/AppError");

class DeviceCategoryService {

    async createCategory(categoryData) {
        const existingCategory =
            await deviceCategoryRepository.findByName(
                categoryData.category_name
            );

        if (existingCategory) {
            throw new AppError(
                "Device category already exists",
                409
            );
        }

        return await deviceCategoryRepository.create(categoryData);
    }

    async getAllCategories() {
        return await deviceCategoryRepository.findAll();
    }

    async getCategoryById(categoryId) {
        const category =
            await deviceCategoryRepository.findById(categoryId);

        if (!category) {
            throw new AppError("Device category not found", 404);
        }

        return category;
    }

    async updateCategory(categoryId, updateData) {
        const category = await this.getCategoryById(categoryId);

        if (updateData.category_name) {
            const existingCategory =
                await deviceCategoryRepository.findByName(
                    updateData.category_name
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

        await deviceCategoryRepository.update(categoryId, updateData);

        return await this.getCategoryById(categoryId);
    }

    async deleteCategory(categoryId) {
        await this.getCategoryById(categoryId);

        await deviceCategoryRepository.delete(categoryId);

        return {
            message: "Device category deleted successfully"
        };
    }
}

module.exports = new DeviceCategoryService();