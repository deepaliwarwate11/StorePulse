const storeRepository = require('../repositories/storeRepository');
const ratingRepository = require('../repositories/ratingRepository');
const { notFound, conflict } = require('../utils/errors');

async function listStores(userId, filters) {
  return storeRepository.listStoresForUser(userId, filters);
}

async function getStoreDetails(storeId, userId) {
  const store = await storeRepository.findStoreDetailsForUser(storeId, userId);
  if (!store) {
    throw notFound('Store not found.');
  }
  return store;
}

async function submitRating(storeId, userId, rating) {
  const exists = await storeRepository.existsById(storeId);
  if (!exists) {
    throw notFound('Store not found.');
  }

  try {
    await ratingRepository.createRating({ userId, storeId, rating });
  } catch (err) {
    if (err.code === '23505') {
      throw conflict('You have already rated this store. Please update your existing rating.');
    }
    throw err;
  }

  return storeRepository.findStoreDetailsForUser(storeId, userId);
}

async function updateRating(storeId, userId, rating) {
  const exists = await storeRepository.existsById(storeId);
  if (!exists) {
    throw notFound('Store not found.');
  }

  const updated = await ratingRepository.updateRating({ userId, storeId, rating });
  if (!updated) {
    throw notFound('You have not rated this store yet.');
  }

  return storeRepository.findStoreDetailsForUser(storeId, userId);
}

async function getMyRatings(userId, filters) {
  return ratingRepository.listRatingsByUser(userId, filters);
}

module.exports = {
  listStores,
  getStoreDetails,
  submitRating,
  updateRating,
  getMyRatings,
};
