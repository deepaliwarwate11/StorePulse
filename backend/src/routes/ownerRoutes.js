const express = require('express');
const ownerController = require('../controllers/ownerController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { ownerRatingsValidator } = require('../validators/ownerValidator');

const router = express.Router();

router.use(authenticate, authorize('STORE_OWNER'));

router.get('/dashboard', ownerController.getDashboard);
router.get('/ratings', ownerRatingsValidator, ownerController.getRatings);

module.exports = router;
