"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("devices", {
      device_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
      },

      model_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: "device_models",
          key: "model_id"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },

      serial_number: {
        type: Sequelize.STRING(150),
        allowNull: false,
        unique: true
      },

      asset_tag: {
        type: Sequelize.STRING(100),
        allowNull: true,
        unique: true
      },

      status: {
        type: Sequelize.ENUM(
          "AVAILABLE",
          "ALLOCATED",
          "IN_REPAIR",
          "RETIRED"
        ),
        allowNull: false,
        defaultValue: "AVAILABLE"
      },

      purchase_date: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },

      warranty_expiry: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },

      condition: {
        type: Sequelize.ENUM(
          "NEW",
          "GOOD",
          "FAIR",
          "DAMAGED"
        ),
        allowNull: false,
        defaultValue: "NEW"
      },

      notes: {
        type: Sequelize.STRING(1000),
        allowNull: true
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

    await queryInterface.addIndex("devices", ["model_id"], {
      name: "idx_devices_model_id"
    });

    await queryInterface.addIndex("devices", ["status"], {
      name: "idx_devices_status"
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("devices");
  }
};