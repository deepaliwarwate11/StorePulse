const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, authorize, verifyCsrf } = require('../middleware/authMiddleware');
const {
  createUserValidator,
  listUsersValidator,
  userIdValidator,
  createStoreValidator,
  listStoresValidator,
  storeIdValidator,
} = require('../validators/adminValidator');

const router = express.Router();

router.use(authenticate, authorize('ADMIN'), verifyCsrf);

router.get('/dashboard', adminController.getDashboard);
router.get('/users', listUsersValidator, adminController.listUsers);
router.post('/users', createUserValidator, adminController.createUser);
router.get('/users/:id', userIdValidator, adminController.getUserDetails);

router.get('/stores', listStoresValidator, adminController.listStores);
router.post('/stores', createStoreValidator, adminController.createStore);
router.get('/stores/:id', storeIdValidator, adminController.getStoreDetails);

router.get('/available-owners', adminController.getAvailableOwners);

module.exports = router;
