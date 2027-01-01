"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("device_status_history", {
      history_id: {
        type: Sequelize.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },

      device_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: "devices",
          key: "device_id"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },

      previous_status: {
        type: Sequelize.STRING(30),
        allowNull: false
      },

      new_status: {
        type: Sequelize.STRING(30),
        allowNull: false
      },

      changed_by: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: "employees",
          key: "employee_id"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },

      reason: {
        type: Sequelize.STRING(500),
        allowNull: false
      },

      changed_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      }
    });

    await queryInterface.addIndex(
      "device_status_history",
      ["device_id", "changed_at"],
      {
        name: "idx_device_status_history_device_date"
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("device_status_history");
  }
};