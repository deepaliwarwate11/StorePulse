const { body, query } = require('express-validator');
const {
  ALLOWED_ROLES,
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  idParamRule,
  paginationAndSortRules,
  validateRequest,
} = require('./commonValidator');

const createUserValidator = [
  nameRule('name', 'Full name'),
  emailRule('email', 'Email address'),
  passwordRule('password', 'Password'),
  addressRule('address', 'Address'),
  body('role')
    .exists({ values: 'null' })
    .withMessage('Role is required.')
    .isString()
    .withMessage('Role must be text.')
    .trim()
    .isIn(ALLOWED_ROLES)
    .withMessage(`Role must be one of: ${ALLOWED_ROLES.join(', ')}.`),
  validateRequest,
];

const listUsersValidator = [
  ...paginationAndSortRules(['name', 'email', 'address', 'role', 'created_at']),
  query('name').optional().isString().trim().isLength({ max: 100 }),
  query('email').optional().isString().trim().isLength({ max: 254 }),
  query('address').optional().isString().trim().isLength({ max: 200 }),
  query('role')
    .optional({ values: 'falsy' })
    .trim()
    .isIn(ALLOWED_ROLES)
    .withMessage(`Role filter must be one of: ${ALLOWED_ROLES.join(', ')}.`),
  validateRequest,
];

const userIdValidator = [idParamRule('id', 'User ID'), validateRequest];

const createStoreValidator = [
  nameRule('name', 'Store name'),
  emailRule('email', 'Store email'),
  addressRule('address', 'Store address'),
  body('ownerId')
    .exists({ values: 'null' })
    .withMessage('Store owner is required.')
    .isInt({ min: 1 })
    .withMessage('Store owner ID must be a positive integer.')
    .toInt(),
  validateRequest,
];

const listStoresValidator = [
  ...paginationAndSortRules(['name', 'email', 'address', 'average_rating', 'owner_name', 'created_at']),
  query('name').optional().isString().trim().isLength({ max: 100 }),
  query('email').optional().isString().trim().isLength({ max: 254 }),
  query('address').optional().isString().trim().isLength({ max: 200 }),
  query('owner').optional().isString().trim().isLength({ max: 100 }),
  validateRequest,
];

const storeIdValidator = [idParamRule('id', 'Store ID'), validateRequest];

module.exports = {
  createUserValidator,
  listUsersValidator,
  userIdValidator,
  createStoreValidator,
  listStoresValidator,
  storeIdValidator,
};
