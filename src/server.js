require("dotenv").config();

const app = require("./app");
const sequelize = require("./config/database");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await sequelize.authenticate();

        console.log("MySQL database connection successful");

        app.listen(PORT, () => {
            console.log(
                `Employee Admin Service running on port ${PORT}`
            );
        });

    } catch (error) {
        console.error("Unable to start server:", error.message);
        process.exit(1);
    }
};

startServer();


/**
 * one end to end testing remains
 */