// middlewares/errorHandler.js
const {ApiError} = require('./handler');

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  let response;

  if (err instanceof ApiError) {
    response = err.toJSON();
  } else {
    const apiError = new ApiError(statusCode, err.message || "Internal Server Error");
    response = apiError.toJSON();
  }

  if (process.env.NODE_ENV === "development") {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
