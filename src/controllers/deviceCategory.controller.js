const deviceCategoryService = require(
    "../services/deviceCategory.service"
);

class DeviceCategoryController {

    async createCategory(req, res, next) {
        try {
            const category =
                await deviceCategoryService.createCategory(req.body);

            res.status(201).json({
                success: true,
                message: "Device category created successfully",
                data: category
            });

        } catch (error) {
            next(error);
        }
    }

    async getAllCategories(req, res, next) {
        try {
            const categories =
                await deviceCategoryService.getAllCategories();

            res.status(200).json({
                success: true,
                data: categories
            });

        } catch (error) {
            next(error);
        }
    }

    async getCategoryById(req, res, next) {
        try {
            const category =
                await deviceCategoryService.getCategoryById(
                    req.params.id
                );

            res.status(200).json({
                success: true,
                data: category
            });

        } catch (error) {
            next(error);
        }
    }

    async updateCategory(req, res, next) {
        try {
            const category =
                await deviceCategoryService.updateCategory(
                    req.params.id,
                    req.body
                );

            res.status(200).json({
                success: true,
                message: "Device category updated successfully",
                data: category
            });

        } catch (error) {
            next(error);
        }
    }

    async deleteCategory(req, res, next) {
        try {
            const result =
                await deviceCategoryService.deleteCategory(
                    req.params.id
                );

            res.status(200).json({
                success: true,
                ...result
            });

        } catch (error) {
            next(error);
        }
    }
}

module.exports = new DeviceCategoryController();