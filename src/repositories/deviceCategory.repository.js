const DeviceCategory = require("../models/DeviceCategory");

class DeviceCategoryRepository {

    async create(categoryData) {
        return await DeviceCategory.create(categoryData);
    }

    async findAll() {
        return await DeviceCategory.findAll({
            order: [["category_id", "DESC"]]
        });
    }

    async findById(categoryId) {
        return await DeviceCategory.findByPk(categoryId);
    }

    async findByName(categoryName) {
        return await DeviceCategory.findOne({
            where: {
                category_name: categoryName
            }
        });
    }

    async update(categoryId, updateData) {
        const [updatedCount] = await DeviceCategory.update(
            updateData,
            {
                where: {
                    category_id: categoryId
                }
            }
        );

        return updatedCount;
    }

    async delete(categoryId) {
        return await DeviceCategory.destroy({
            where: {
                category_id: categoryId
            }
        });
    }
}

module.exports = new DeviceCategoryRepository();