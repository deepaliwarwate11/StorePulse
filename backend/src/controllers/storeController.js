const storeService = require('../services/storeService');
const { sendSuccess } = require('../utils/response');

async function listStores(req, res, next) {
  try {
    const result = await storeService.listStores(req.user.id, req.query);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Stores retrieved successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

async function getStoreDetails(req, res, next) {
  try {
    const store = await storeService.getStoreDetails(req.params.id, req.user.id);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Store details retrieved successfully.',
      data: { store },
    });
  } catch (err) {
    return next(err);
  }
}

async function submitRating(req, res, next) {
  try {
    const store = await storeService.submitRating(req.params.id, req.user.id, req.body.rating);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Rating submitted successfully.',
      data: { store },
    });
  } catch (err) {
    return next(err);
  }
}

async function updateRating(req, res, next) {
  try {
    const store = await storeService.updateRating(req.params.id, req.user.id, req.body.rating);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Rating updated successfully.',
      data: { store },
    });
  } catch (err) {
    return next(err);
  }
}

async function getMyRatings(req, res, next) {
  try {
    const result = await storeService.getMyRatings(req.user.id, req.query);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Your ratings retrieved successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listStores,
  getStoreDetails,
  submitRating,
  updateRating,
  getMyRatings,
};
