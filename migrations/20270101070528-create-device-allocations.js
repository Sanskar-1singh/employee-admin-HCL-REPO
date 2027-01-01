
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("device_allocations", {
      allocation_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
      },

      request_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        unique: true,
        references: {
          model: "device_requests",
          key: "request_id"
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT"
      },

      device_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: "devices",
          key: "device_id"
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT"
      },

      employee_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: "employees",
          key: "employee_id"
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT"
      },

      allocated_by: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: "employees",
          key: "employee_id"
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT"
      },

      status: {
        type: Sequelize.ENUM(
          "ACTIVE",
          "RETURN_PENDING",
          "RETURNED"
        ),
        allowNull: false,
        defaultValue: "ACTIVE"
      },

      allocated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      },

      return_requested_at: {
        type: Sequelize.DATE,
        allowNull: true
      },

      returned_at: {
        type: Sequelize.DATE,
        allowNull: true
      },

      return_confirmed_by: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: {
          model: "employees",
          key: "employee_id"
        },
        onUpdate: "RESTRICT",
        onDelete: "RESTRICT"
      },

      allocation_notes: {
        type: Sequelize.STRING(500),
        allowNull: true
      },

      return_notes: {
        type: Sequelize.STRING(500),
        allowNull: true
      },

      // Unique non-null value prevents a device
      // from having multiple active allocations.
      active_device_id: {
        type: Sequelize.BIGINT,
        allowNull: true,
        unique: true
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      }
    });

    await queryInterface.addIndex(
      "device_allocations",
      ["employee_id", "status"],
      { name: "idx_allocations_employee_status" }
    );

    await queryInterface.addIndex(
      "device_allocations",
      ["device_id"],
      { name: "idx_allocations_device" }
    );

    await queryInterface.addIndex(
      "device_allocations",
      ["active_device_id"],
      { name: "idx_allocations_active_device" }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("device_allocations");
  }
};
