
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("device_requests", {
      request_id: {
        type: Sequelize.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },

      employee_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: "employees",
          key: "employee_id"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },

      device_id: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: "devices",
          key: "device_id"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },

      model_id: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: "device_models",
          key: "model_id"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },

      request_reason: {
        type: Sequelize.STRING(500),
        allowNull: false
      },

      status: {
        type: Sequelize.ENUM(
          "PENDING",
          "APPROVED",
          "REJECTED",
          "CANCELLED"
        ),
        allowNull: false,
        defaultValue: "PENDING"
      },

      manager_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: "employees",
          key: "employee_id"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },

      manager_comments: {
        type: Sequelize.STRING(500),
        allowNull: true
      },

      requested_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      },

      decided_at: {
        type: Sequelize.DATE,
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

    await queryInterface.addIndex(
      "device_requests",
      ["employee_id", "status"],
      {
        name: "idx_device_requests_employee_status"
      }
    );

    await queryInterface.addIndex(
      "device_requests",
      ["manager_id", "status"],
      {
        name: "idx_device_requests_manager_status"
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("device_requests");
  }
};
