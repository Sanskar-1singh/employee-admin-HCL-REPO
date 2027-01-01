const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const errorMiddleware = require("./middlewares/error.middleware");

const app = express();

const authenticate = require("./middlewares/auth.middleware");
const authorize = require("./middlewares/authorize.middleware");
const deviceCategoryRoutes = require("./routes/deviceCategory.routes");
const deviceModelRoutes = require("./routes/deviceModel.routes");
const deviceRoutes = require("./routes/device.routes");

// Security middleware
app.use(helmet());

// CORS
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));

// Request body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Employee Admin Service is running"
    });
});

app.use("/api/device-categories", deviceCategoryRoutes);
app.use("/api/device-models", deviceModelRoutes);
app.use("/api/devices", deviceRoutes);


// Verify authenticated user
app.get(
    "/api/auth-check",
    authenticate,
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Authentication successful",
            user: req.user
        });
    }
);

// Verify admin access
app.get(
    "/api/admin-check",
    authenticate,
    authorize("ADMIN"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Admin authorization successful"
        });
    }
);

// 404 handler
app.use((req, res, next) => {
    const AppError = require("./utils/AppError");

    next(new AppError(
        `Route ${req.originalUrl} not found`,
        404
    ));
});

// Centralized error handler - must be last
app.use(errorMiddleware);

module.exports = app;