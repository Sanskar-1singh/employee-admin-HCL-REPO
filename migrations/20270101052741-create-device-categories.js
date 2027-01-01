"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("device_categories", {
            category_id: {
                type: Sequelize.BIGINT,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true
            },

            category_name: {
                type: Sequelize.STRING(100),
                allowNull: false,
                unique: true
            },

            description: {
                type: Sequelize.STRING(500),
                allowNull: true
            },

            is_active: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: true
            },

            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
            },

            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal(
                    "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
                )
            }
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("device_categories");
    }
};