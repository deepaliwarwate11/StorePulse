const { body, param, query, validationResult } = require('express-validator');
const { badRequest } = require('../utils/errors');

const ALLOWED_ROLES = ['ADMIN', 'USER', 'STORE_OWNER'];

function validateRequest(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path || err.param || 'request',
    message: err.msg,
  }));

  return next(badRequest('Validation failed', errors));
}

function nameRule(field = 'name', label = 'Full name') {
  return body(field)
    .exists({ values: 'null' })
    .withMessage(`${label} is required.`)
    .isString()
    .withMessage(`${label} must be text.`)
    .trim()
    .notEmpty()
    .withMessage(`${label} cannot be empty.`)
    .isLength({ min: 20, max: 60 })
    .withMessage(`${label} must be between 20 and 60 characters.`);
}

function emailRule(field = 'email', label = 'Email address') {
  return body(field)
    .exists({ values: 'null' })
    .withMessage(`${label} is required.`)
    .isString()
    .withMessage(`${label} must be text.`)
    .trim()
    .toLowerCase()
    .notEmpty()
    .withMessage(`${label} cannot be empty.`)
    .isLength({ max: 254 })
    .withMessage(`${label} must not exceed 254 characters.`)
    .isEmail()
    .withMessage(`Please provide a valid ${label.toLowerCase()}.`);
}

function addressRule(field = 'address', label = 'Address') {
  return body(field)
    .exists({ values: 'null' })
    .withMessage(`${label} is required.`)
    .isString()
    .withMessage(`${label} must be text.`)
    .trim()
    .notEmpty()
    .withMessage(`${label} cannot be empty.`)
    .isLength({ max: 400 })
    .withMessage(`${label} must not exceed 400 characters.`);
}

function passwordRule(field = 'password', label = 'Password') {
  return body(field)
    .exists({ values: 'null' })
    .withMessage(`${label} is required.`)
    .isString()
    .withMessage(`${label} must be text.`)
    .isLength({ min: 8, max: 16 })
    .withMessage(`${label} must be between 8 and 16 characters.`)
    .matches(/[A-Z]/)
    .withMessage(`${label} must include at least one uppercase letter.`)
    .matches(/[^A-Za-z0-9]/)
    .withMessage(`${label} must include at least one special character.`);
}

function idParamRule(paramName = 'id', label = 'Resource ID') {
  return param(paramName)
    .isInt({ min: 1 })
    .withMessage(`${label} must be a positive integer.`)
    .toInt();
}

function paginationAndSortRules(allowedSortFields) {
  return [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer.')
      .toInt(),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be an integer between 1 and 100.')
      .toInt(),
    query('sortBy')
      .optional()
      .isIn(allowedSortFields)
      .withMessage(`sortBy must be one of: ${allowedSortFields.join(', ')}.`),
    query('sortOrder')
      .optional()
      .trim()
      .toLowerCase()
      .isIn(['asc', 'desc'])
      .withMessage('sortOrder must be either asc or desc.'),
  ];
}

module.exports = {
  ALLOWED_ROLES,
  validateRequest,
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  idParamRule,
  paginationAndSortRules,
};
