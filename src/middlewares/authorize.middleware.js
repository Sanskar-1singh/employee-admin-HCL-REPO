const AppError = require("../utils/AppError");

const authorize = (...allowedRoles) => {
    return (req, res, next) => {

        if (!req.user) {
            return next(
                new AppError("Authentication required", 401)
            );
        }

        const userRoles = req.user.roles.map(role =>
            String(role).replace(/^ROLE_/, "")
        );

        const hasPermission = allowedRoles.some(role =>
            userRoles.includes(
                String(role).replace(/^ROLE_/, "")
            )
        );

        if (!hasPermission) {
            return next(
                new AppError(
                    "You are not authorized to perform this action",
                    403
                )
            );
        }

        next();
    };
};

module.exports = authorize;