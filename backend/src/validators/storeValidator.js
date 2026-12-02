const { body, query } = require('express-validator');
const {
  idParamRule,
  paginationAndSortRules,
  validateRequest,
} = require('./commonValidator');

const listStoresValidator = [
  ...paginationAndSortRules(['name', 'average_rating', 'created_at']),
  query('search').optional().isString().trim().isLength({ max: 200 }),
  query('name').optional().isString().trim().isLength({ max: 100 }),
  query('address').optional().isString().trim().isLength({ max: 200 }),
  validateRequest,
];

const storeIdParamValidator = [idParamRule('id', 'Store ID'), validateRequest];

const ratingValidator = [
  idParamRule('id', 'Store ID'),
  body('rating')
    .exists({ values: 'null' })
    .withMessage('Rating is required.')
    .custom((value) => {
      if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 5) {
        throw new Error('Rating must be an integer between 1 and 5.');
      }
      return true;
    }),
  validateRequest,
];

const myRatingsValidator = [
  ...paginationAndSortRules(['store_name', 'rating', 'average_rating', 'updated_at']),
  query('search').optional().isString().trim().isLength({ max: 200 }),
  validateRequest,
];

module.exports = {
  listStoresValidator,
  storeIdParamValidator,
  ratingValidator,
  myRatingsValidator,
};
