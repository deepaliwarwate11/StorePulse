const storeRepository = require('../repositories/storeRepository');
const ratingRepository = require('../repositories/ratingRepository');

async function getDashboard(ownerId) {
  const store = await storeRepository.findOwnerStoreDashboard(ownerId);
  if (!store) {
    return {
      hasStore: false,
      store: null,
    };
  }
  return {
    hasStore: true,
    store,
  };
}

async function getRatings(ownerId, filters) {
  // Always resolve store ownership on the server using the authenticated owner ID
  const store = await storeRepository.findStoreByOwnerId(ownerId);
  if (!store) {
    return {
      hasStore: false,
      store: null,
      items: [],
      pagination: {
        page: 1,
        limit: 10,
        totalRecords: 0,
        totalPages: 1,
      },
    };
  }

  const result = await ratingRepository.listRatingsForStore(store.id, filters);
  return {
    hasStore: true,
    store: {
      id: store.id,
      name: store.name,
    },
    items: result.items,
    pagination: result.pagination,
  };
}

module.exports = {
  getDashboard,
  getRatings,
};
