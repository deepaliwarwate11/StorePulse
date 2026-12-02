const { query } = require('express-validator');
const { paginationAndSortRules, validateRequest } = require('./commonValidator');

const ownerRatingsValidator = [
  ...paginationAndSortRules(['customer_name', 'rating', 'created_at', 'updated_at']),
  query('search').optional().isString().trim().isLength({ max: 100 }),
  validateRequest,
];

module.exports = {
  ownerRatingsValidator,
};
