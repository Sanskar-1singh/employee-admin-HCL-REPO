const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const AppError = require("../utils/AppError");

// Load Spring Boot's public key
const publicKeyPath = path.resolve(
    process.cwd(),
    process.env.JWT_PUBLIC_KEY_PATH
);

const publicKey = fs.readFileSync(publicKeyPath, "utf8");

// Extract JWT from request
const extractToken = (req) => {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
        return authHeader.substring(7);
    }

    // Support Spring Boot's HttpOnly authentication cookie
    const cookies = req.headers.cookie || "";

    const authCookie = cookies
        .split(";")
        .map(cookie => cookie.trim())
        .find(cookie => cookie.startsWith("IMS_AUTH="));

    if (authCookie) {
        return decodeURIComponent(
            authCookie.substring("IMS_AUTH=".length)
        );
    }

    return null;
};

// Authentication middleware
const authenticate = (req, res, next) => {
    try {
        const token = extractToken(req);

        if (!token) {
            throw new AppError(
                "Authentication token required",
                401
            );
        }

        const decoded = jwt.verify(token, publicKey, {
            algorithms: ["RS256"],
            issuer: process.env.JWT_ISSUER
        });

        if (
            !decoded.sub ||
            !Array.isArray(decoded.roles)
        ) {
            throw new AppError(
                "Invalid JWT payload",
                401
            );
        }

        // Attach authenticated user to request
        req.user = {
            employeeId: decoded.sub,
            roles: decoded.roles
        };

        next();

    } catch (error) {
        if (error instanceof AppError) {
            return next(error);
        }

        if (error.name === "TokenExpiredError") {
            return next(
                new AppError("JWT has expired", 401)
            );
        }

        if (error.name === "JsonWebTokenError") {
            return next(
                new AppError("Invalid JWT", 401)
            );
        }

        next(error);
    }
};

module.exports = authenticate;