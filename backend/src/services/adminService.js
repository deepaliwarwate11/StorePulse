const bcrypt = require('bcrypt');
const config = require('../config/env');
const db = require('../config/db');
const userRepository = require('../repositories/userRepository');
const storeRepository = require('../repositories/storeRepository');
const { conflict, notFound, badRequest } = require('../utils/errors');

async function getDashboardStats() {
  return storeRepository.getAdminDashboardStats();
}

async function listUsers(filters) {
  return userRepository.listUsers(filters);
}

async function createUser({ name, email, password, address, role }) {
  const exists = await userRepository.existsByEmail(email);
  if (exists) {
    throw conflict('An account with this email address already exists.', [
      { field: 'email', message: 'Email address is already registered.' },
    ]);
  }

  const passwordHash = await bcrypt.hash(password, config.bcryptSaltRounds);
  return userRepository.createUser({
    name,
    email,
    passwordHash,
    address,
    role,
  });
}

async function getUserDetails(userId) {
  const user = await userRepository.findUserDetailsById(userId);
  if (!user) {
    throw notFound('User not found.');
  }
  return user;
}

async function listStores(filters) {
  return storeRepository.listStoresForAdmin(filters);
}

async function createStore({ name, email, address, ownerId }) {
  return db.withTransaction(async (client) => {
    const ownerResult = await client.query(
      'SELECT id, name, email, role FROM users WHERE id = $1 FOR UPDATE',
      [ownerId]
    );
    const owner = ownerResult.rows[0];
    if (!owner) {
      throw notFound('Selected store owner does not exist.');
    }
    if (owner.role !== 'STORE_OWNER') {
      throw badRequest('Assigned user must have the STORE_OWNER role.', [
        { field: 'ownerId', message: 'Selected user is not a store owner.' },
      ]);
    }

    const existingStore = await client.query('SELECT id FROM stores WHERE owner_id = $1', [ownerId]);
    if (existingStore.rowCount > 0) {
      throw conflict('This store owner is already assigned to another store.', [
        { field: 'ownerId', message: 'This store owner already manages a store.' },
      ]);
    }

    const insertResult = await client.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, address, owner_id, created_at`,
      [name, email, address, ownerId]
    );
    const store = insertResult.rows[0];

    return {
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      ownerId: store.owner_id,
      ownerName: owner.name,
      ownerEmail: owner.email,
      averageRating: null,
      totalRatings: 0,
      createdAt: store.created_at,
    };
  });
}

async function getStoreDetails(storeId) {
  const store = await storeRepository.findStoreDetailsForAdmin(storeId);
  if (!store) {
    throw notFound('Store not found.');
  }
  return store;
}

async function getAvailableOwners() {
  return userRepository.findAvailableOwners();
}

module.exports = {
  getDashboardStats,
  listUsers,
  createUser,
  getUserDetails,
  listStores,
  createStore,
  getStoreDetails,
  getAvailableOwners,
};
