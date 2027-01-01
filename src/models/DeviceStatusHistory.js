const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const DeviceStatusHistory = sequelize.define(
  "DeviceStatusHistory",
  {
    history_id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    device_id: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    previous_status: {
      type: DataTypes.STRING(30),
      allowNull: false
    },
    new_status: {
      type: DataTypes.STRING(30),
      allowNull: false
    },
    changed_by: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    reason: {
      type: DataTypes.STRING(500),
      allowNull: false
    },
    changed_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    tableName: "device_status_history",
    timestamps: false,
    freezeTableName: true
  }
);

module.exports = DeviceStatusHistory;