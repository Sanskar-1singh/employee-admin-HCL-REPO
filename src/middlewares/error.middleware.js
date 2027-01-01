const AppError = require("../utils/AppError");

const errorMiddleware = (err, req, res, next) => {
    let error = err;

    if (!(error instanceof AppError)) {
        error = new AppError(
            "Internal server error",
            500
        );
    }

    const response = {
        success: false,
        status: error.status,
        message: error.message
    };

    if (process.env.NODE_ENV === "development") {
        response.stack = err.stack;
    }

    res.status(error.statusCode).json(response);
};

module.exports = errorMiddleware;