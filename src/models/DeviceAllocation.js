
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const DeviceAllocation = sequelize.define(
  "DeviceAllocation",
  {
    allocation_id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true
    },

    request_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      unique: true
    },

    device_id: {
      type: DataTypes.BIGINT,
      allowNull: false
    },

    employee_id: {
      type: DataTypes.BIGINT,
      allowNull: false
    },

    allocated_by: {
      type: DataTypes.BIGINT,
      allowNull: false
    },

    status: {
      type: DataTypes.ENUM(
        "ACTIVE",
        "RETURN_PENDING",
        "RETURNED"
      ),
      allowNull: false,
      defaultValue: "ACTIVE"
    },

    allocated_at: {
      type: DataTypes.DATE,
      allowNull: false
    },

    return_requested_at: {
      type: DataTypes.DATE,
      allowNull: true
    },

    returned_at: {
      type: DataTypes.DATE,
      allowNull: true
    },

    return_confirmed_by: {
      type: DataTypes.BIGINT,
      allowNull: true
    },

    allocation_notes: {
      type: DataTypes.STRING(500),
      allowNull: true
    },

    return_notes: {
      type: DataTypes.STRING(500),
      allowNull: true
    },

    active_device_id: {
      type: DataTypes.BIGINT,
      allowNull: true,
      unique: true
    },

    created_at: {
      type: DataTypes.DATE,
      allowNull: false
    },

    updated_at: {
      type: DataTypes.DATE,
      allowNull: false
    }
  },
  {
    tableName: "device_allocations",
    timestamps: false
  }
);

module.exports = DeviceAllocation;
