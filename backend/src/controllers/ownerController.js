const ownerService = require('../services/ownerService');
const { sendSuccess } = require('../utils/response');

async function getDashboard(req, res, next) {
  try {
    const data = await ownerService.getDashboard(req.user.id);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Store owner dashboard retrieved successfully.',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

async function getRatings(req, res, next) {
  try {
    const data = await ownerService.getRatings(req.user.id, req.query);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Customer ratings retrieved successfully.',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboard,
  getRatings,
};
