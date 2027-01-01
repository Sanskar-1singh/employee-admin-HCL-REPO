
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const DeviceRequest = sequelize.define(
  "DeviceRequest",
  {
    request_id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    employee_id: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    device_id: {
      type: DataTypes.BIGINT,
      allowNull: true
    },
    model_id: {
      type: DataTypes.BIGINT,
      allowNull: true
    },
    request_reason: {
      type: DataTypes.STRING(500),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM(
        "PENDING",
        "APPROVED",
        "REJECTED",
        "CANCELLED"
      ),
      allowNull: false,
      defaultValue: "PENDING"
    },
    manager_id: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    manager_comments: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    requested_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    decided_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    tableName: "device_requests",
    timestamps: false,
    freezeTableName: true
  }
);

module.exports = DeviceRequest;
