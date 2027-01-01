const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Device = sequelize.define(
  "Device",
  {
    device_id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    model_id: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    serial_number: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true
    },
    asset_tag: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: true
    },
    status: {
      type: DataTypes.ENUM("AVAILABLE", "ALLOCATED", "IN_REPAIR", "RETIRED"),
      allowNull: false,
      defaultValue: "AVAILABLE"
    },
    purchase_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    warranty_expiry: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    condition: {
      type: DataTypes.ENUM("NEW", "GOOD", "FAIR", "DAMAGED"),
      allowNull: false,
      defaultValue: "NEW"
    },
    notes: {
      type: DataTypes.STRING(1000),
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
    tableName: "devices",
    timestamps: false,
    freezeTableName: true
  }
);

module.exports = Device;