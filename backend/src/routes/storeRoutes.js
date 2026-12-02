const express = require('express');
const storeController = require('../controllers/storeController');
const { authenticate, authorize, verifyCsrf } = require('../middleware/authMiddleware');
const {
  listStoresValidator,
  storeIdParamValidator,
  ratingValidator,
} = require('../validators/storeValidator');

const router = express.Router();

router.use(authenticate, authorize('USER'), verifyCsrf);

router.get('/', listStoresValidator, storeController.listStores);
router.get('/:id', storeIdParamValidator, storeController.getStoreDetails);
router.post('/:id/ratings', ratingValidator, storeController.submitRating);
router.put('/:id/ratings', ratingValidator, storeController.updateRating);

module.exports = router;
