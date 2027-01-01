"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("device_models", {
      model_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
      },

      category_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: "device_categories",
          key: "category_id"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },

      manufacturer: {
        type: Sequelize.STRING(100),
        allowNull: false
      },

      model_name: {
        type: Sequelize.STRING(150),
        allowNull: false
      },

      model_number: {
        type: Sequelize.STRING(100),
        allowNull: true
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

    await queryInterface.addIndex(
      "device_models",
      ["category_id", "manufacturer", "model_name"],
      {
        unique: true,
        name: "uq_device_model_category_manufacturer_name"
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("device_models");
  }
};