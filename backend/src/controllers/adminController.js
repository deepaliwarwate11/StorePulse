const adminService = require('../services/adminService');
const { sendSuccess } = require('../utils/response');

async function getDashboard(_req, res, next) {
  try {
    const stats = await adminService.getDashboardStats();
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Administrator dashboard statistics retrieved.',
      data: stats,
    });
  } catch (err) {
    return next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const result = await adminService.listUsers(req.query);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Users retrieved successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const user = await adminService.createUser({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      address: req.body.address,
      role: req.body.role,
    });
    return sendSuccess(res, {
      statusCode: 201,
      message: 'User account created successfully.',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

async function getUserDetails(req, res, next) {
  try {
    const user = await adminService.getUserDetails(req.params.id);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'User details retrieved successfully.',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

async function listStores(req, res, next) {
  try {
    const result = await adminService.listStores(req.query);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Stores retrieved successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

async function createStore(req, res, next) {
  try {
    const store = await adminService.createStore({
      name: req.body.name,
      email: req.body.email,
      address: req.body.address,
      ownerId: req.body.ownerId,
    });
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Store registered successfully.',
      data: { store },
    });
  } catch (err) {
    return next(err);
  }
}

async function getStoreDetails(req, res, next) {
  try {
    const store = await adminService.getStoreDetails(req.params.id);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Store details retrieved successfully.',
      data: { store },
    });
  } catch (err) {
    return next(err);
  }
}

async function getAvailableOwners(_req, res, next) {
  try {
    const owners = await adminService.getAvailableOwners();
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Available store owners retrieved.',
      data: { owners },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboard,
  listUsers,
  createUser,
  getUserDetails,
  listStores,
  createStore,
  getStoreDetails,
  getAvailableOwners,
};
