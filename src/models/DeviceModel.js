const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const DeviceModel = sequelize.define(
  "DeviceModel",
  {
    model_id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    category_id: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    manufacturer: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    model_name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    model_number: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    description: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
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
    tableName: "device_models",
    timestamps: false,
    freezeTableName: true
  }
);

module.exports = DeviceModel;