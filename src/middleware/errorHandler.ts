import { Request, Response, NextFunction } from "express";
import AppError from "../utils/AppError";

/* -------------------------------------------------------------------------- */
/*                           DEV vs PROD Response                             */
/* -------------------------------------------------------------------------- */
const sendErrorDev = (err: AppError, res: Response) => {
  res.status(err.statusCode || 500).json({
    success: false,
    error: {
      message: err.message,
      statusCode: err.statusCode,
      stack: err.stack,
      name: err.name,
      details: err,
    },
  });
};

const sendErrorProd = (err: AppError, res: Response) => {
  // Known (operational) errors → show to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        message: err.message,
      },
    });
  } else {
    // Unknown / programming errors → don’t leak details
    console.error("❌ UNEXPECTED ERROR:", err);
    res.status(500).json({
      success: false,
      error: {
        message: "Something went wrong! Please try again later.",
      },
    });
  }
};

/* -------------------------------------------------------------------------- */
/*                       SPECIFIC ERROR HANDLERS                              */
/* -------------------------------------------------------------------------- */

// Handle invalid MongoDB ID (CastError)
const handleCastErrorDB = (err: any) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new AppError(message, 400);
};

// Handle duplicate fields in MongoDB
const handleDuplicateFieldsDB = (err: any) => {
  const value = err.keyValue ? JSON.stringify(err.keyValue) : "";
  const message = `Duplicate field value: ${value}. Please use another value.`;
  return new AppError(message, 400);
};

// Handle validation errors in MongoDB
const handleValidationErrorDB = (err: any) => {
  const errors = Object.values(err.errors).map((el: any) => el.message);
  const message = `Invalid input data. ${errors.join(". ")}`;
  return new AppError(message, 400);
};

// Handle JWT errors
const handleJWTError = () =>
  new AppError("Invalid token. Please log in again.", 401);

const handleJWTExpiredError = () =>
  new AppError("Your token has expired. Please log in again.", 401);

/* -------------------------------------------------------------------------- */
/*                        GLOBAL ERROR HANDLER                                */
/* -------------------------------------------------------------------------- */
export default (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  err.statusCode = err.statusCode || 500;
  err.message = err.message || "Internal Server Error";

  let error = { ...err, message: err.message };

  if (process.env.NODE_ENV === "development") {
    sendErrorDev(err, res);
  } else if (process.env.NODE_ENV === "production") {
    // 🔎 Handle specific known errors
    if (err.name === "CastError") error = handleCastErrorDB(err);
    if (err.code === 11000) error = handleDuplicateFieldsDB(err);
    if (err.name === "ValidationError") error = handleValidationErrorDB(err);
    if (err.name === "JsonWebTokenError") error = handleJWTError();
    if (err.name === "TokenExpiredError") error = handleJWTExpiredError();

    sendErrorProd(error as AppError, res);
  }
};
