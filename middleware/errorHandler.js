// middlewares/errorHandler.js
import { formatMongooseError } from "../utils/formatMongooseError.js";

export const errorHandler = (err, req, res, next) => {

  // Handle Mongoose validation errors
  if (err.name === "ValidationError") {
    return res.status(400).json({
      status: "fail",
      message: "Validation error",
      errors: formatMongooseError(err),
    });
  }

  // Handle duplicate key errors
  if (err.code === 11000) {
    return res.status(400).json({
      status: "fail",
      message: "Duplicate field value entered",
      errors: err.keyValue,
    });
  }

  // Default error
  res.status(500).json({
    status: "error",
    message: err.message || "Server error",
  });
};
