const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
    "ims_auth",
    "root",
    "YourStrongPassword",
    {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 3306),
        dialect: "mysql",
        logging: false,

        dialectOptions: {
            allowPublicKeyRetrieval: true
        },

        pool: {
            max: 10,
            min: 0,
            acquire: 30000,
            idle: 10000
        },

        define: {
            timestamps: false,
            freezeTableName: true
        }
    }
);

module.exports = sequelize;