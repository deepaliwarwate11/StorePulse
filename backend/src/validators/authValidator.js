const { body } = require('express-validator');
const {
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  validateRequest,
} = require('./commonValidator');

const FORBIDDEN_REGISTER_FIELDS = ['role', 'token_version', 'tokenVersion', 'id', 'password_hash', 'passwordHash'];

function rejectSensitiveRegistrationFields(req, _res, next) {
  const present = FORBIDDEN_REGISTER_FIELDS.filter((field) =>
    Object.prototype.hasOwnProperty.call(req.body || {}, field)
  );
  if (present.length > 0) {
    return next(
      require('../utils/errors').badRequest('Unexpected fields are not allowed during registration.', [
        {
          field: present[0],
          message: `Field '${present[0]}' cannot be set during public registration.`,
        },
      ])
    );
  }
  return next();
}

const registerValidator = [
  rejectSensitiveRegistrationFields,
  nameRule('name', 'Full name'),
  emailRule('email', 'Email address'),
  addressRule('address', 'Address'),
  passwordRule('password', 'Password'),
  body('confirmPassword')
    .exists({ values: 'null' })
    .withMessage('Confirm password is required.')
    .isString()
    .withMessage('Confirm password must be text.')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords do not match.'),
  validateRequest,
];

const loginValidator = [
  emailRule('email', 'Email address'),
  body('password')
    .exists({ values: 'null' })
    .withMessage('Password is required.')
    .isString()
    .withMessage('Password must be text.')
    .notEmpty()
    .withMessage('Password cannot be empty.'),
  validateRequest,
];

const changePasswordValidator = [
  body('currentPassword')
    .exists({ values: 'null' })
    .withMessage('Current password is required.')
    .isString()
    .withMessage('Current password must be text.')
    .notEmpty()
    .withMessage('Current password cannot be empty.'),
  passwordRule('newPassword', 'New password'),
  body('confirmNewPassword')
    .exists({ values: 'null' })
    .withMessage('Confirm new password is required.')
    .isString()
    .withMessage('Confirm new password must be text.')
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage('New passwords do not match.'),
  validateRequest,
];

module.exports = {
  registerValidator,
  loginValidator,
  changePasswordValidator,
};
