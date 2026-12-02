const express = require('express');
const authController = require('../controllers/authController');
const { authenticate, verifyCsrf } = require('../middleware/authMiddleware');
const { authRateLimiter } = require('../middleware/rateLimiters');
const {
  registerValidator,
  loginValidator,
  changePasswordValidator,
} = require('../validators/authValidator');

const router = express.Router();

router.get('/csrf-token', authController.getCsrfToken);
router.post('/register', authRateLimiter, registerValidator, authController.register);
router.post('/login', authRateLimiter, loginValidator, authController.login);
router.post('/logout', authenticate, verifyCsrf, authController.logout);
router.get('/me', authenticate, authController.getProfile);
router.patch(
  '/change-password',
  authenticate,
  verifyCsrf,
  changePasswordValidator,
  authController.changePassword
);

module.exports = router;
