
const AppError = require("./AppError");

function handleDatabaseError(error, resourceName = "Record") {

  // Preserve application-level errors.
  if (error instanceof AppError) {
    throw error;
  }

  const code = error?.original?.code || error?.parent?.code;

  // Foreign key constraint violation.
  if (
    code === "ER_ROW_IS_REFERENCED_2" ||
    code === "ER_ROW_IS_REFERENCED" ||
    error?.name === "SequelizeForeignKeyConstraintError"
  ) {
    throw new AppError(
      `${resourceName} cannot be deleted because it is being used by other records`,
      409
    );
  }

  // Duplicate unique constraint.
  if (
    code === "ER_DUP_ENTRY" ||
    error?.name === "SequelizeUniqueConstraintError"
  ) {
    throw new AppError(
      `${resourceName} conflicts with an existing record`,
      409
    );
  }

  // Sequelize validation errors.
  if (error?.name === "SequelizeValidationError") {
    throw new AppError(
      error.errors?.map(item => item.message).join(", ") ||
        "Database validation failed",
      400
    );
  }

  // Unknown errors should reach the global error middleware.
  throw error;
}

module.exports = handleDatabaseError;
