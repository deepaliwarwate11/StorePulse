const express = require('express');
const storeController = require('../controllers/storeController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { myRatingsValidator } = require('../validators/storeValidator');

const router = express.Router();

router.use(authenticate, authorize('USER'));

router.get('/me/ratings', myRatingsValidator, storeController.getMyRatings);

module.exports = router;
