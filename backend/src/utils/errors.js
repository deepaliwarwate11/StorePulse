class AppError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
  }
}

function badRequest(message = 'Validation failed', errors = []) {
  return new AppError(400, message, errors);
}

function unauthorized(message = 'Authentication required') {
  return new AppError(401, message);
}

function forbidden(message = 'You do not have permission to perform this action') {
  return new AppError(403, message);
}

function notFound(message = 'Requested resource was not found') {
  return new AppError(404, message);
}

function conflict(message = 'Resource conflict', errors = []) {
  return new AppError(409, message, errors);
}

module.exports = {
  AppError,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
};
