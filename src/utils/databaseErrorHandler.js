const AppError = require("./AppError");

function handleDatabaseError(error, resourceName = "Record") {
  const code = error?.original?.code || error?.parent?.code;

  if (
    code === "ER_ROW_IS_REFERENCED_2" ||
    code === "ER_ROW_IS_REFERENCED"
  ) {
    throw new AppError(
      `${resourceName} cannot be deleted because it is being used by other records`,
      409
    );
  }

  if (
    code === "ER_DUP_ENTRY"
  ) {
    throw new AppError(
      `${resourceName} conflicts with an existing record`,
      409
    );
  }

  throw error;
}

module.exports = handleDatabaseError;