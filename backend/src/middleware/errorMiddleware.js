const { AppError } = require('../utils/errors');
const { sendError } = require('../utils/response');
const config = require('../config/env');

function notFoundHandler(req, res) {
  return sendError(res, {
    statusCode: 404,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    errors: [],
  });
}

function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors || [],
    });
  }

  // Handle malformed JSON request bodies cleanly
  if (err.type === 'entity.parse.failed') {
    return sendError(res, {
      statusCode: 400,
      message: 'Invalid JSON request payload',
      errors: [],
    });
  }

  // Map PostgreSQL constraint error codes without exposing raw database internals
  if (err.code === '23505') {
    let message = 'A record with this value already exists.';
    if (err.constraint === 'uq_users_email') {
      message = 'An account with this email address already exists.';
    } else if (err.constraint === 'uq_stores_owner_id') {
      message = 'This store owner is already assigned to another store.';
    } else if (err.constraint === 'uq_ratings_user_store') {
      message = 'You have already rated this store. Please update your existing rating.';
    }
    return sendError(res, {
      statusCode: 409,
      message,
      errors: [],
    });
  }

  if (err.code === '23503' || err.code === '23514' || err.code === '22P02') {
    return sendError(res, {
      statusCode: 400,
      message: 'The submitted data violates database validation constraints.',
      errors: [],
    });
  }

  if (!config.isTest) {
    console.error('Unhandled server error:', err);
  }

  return sendError(res, {
    statusCode: 500,
    message: 'An unexpected internal server error occurred.',
    errors: [],
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
