const crypto = require("crypto");

const Response = (success, data, message) => {
  return {
    success: success || false,
    data: data || null,
    message: message || null,
  };
};

// utils/ApiError.js
class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode || 500;
    this.message = message || "Internal Server Error";
    this.details = details || null;
    this.success = false;

    // Capture stack trace for debugging
    Error.captureStackTrace(this, this.constructor);
  }

  // 👇 Helper method to return JSON safely
  toJSON() {
    return {
      success: this.success,
      statusCode: this.statusCode,
      message: this.message,
      details: this.details,
    };
  }
}



const CatchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = { Response, ApiError ,CatchAsync};
