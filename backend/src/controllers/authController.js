const authService = require('../services/authService');
const config = require('../config/env');
const { sendSuccess } = require('../utils/response');
const {
  generateCsrfToken,
  getCsrfCookieOptions,
  setAuthCookies,
  clearAuthCookies,
} = require('../utils/cookies');

async function register(req, res, next) {
  try {
    const user = await authService.register({
      name: req.body.name,
      email: req.body.email,
      address: req.body.address,
      password: req.body.password,
    });
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Registration successful. Please sign in.',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { user, token } = await authService.login({
      email: req.body.email,
      password: req.body.password,
    });
    setAuthCookies(res, token);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Login successful.',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

async function logout(_req, res, next) {
  try {
    clearAuthCookies(res);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Logged out successfully.',
      data: {},
    });
  } catch (err) {
    return next(err);
  }
}

async function getProfile(req, res, next) {
  try {
    if (!req.cookies?.[config.csrf.cookieName]) {
      res.cookie(config.csrf.cookieName, generateCsrfToken(), getCsrfCookieOptions());
    }
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Authenticated user profile retrieved.',
      data: {
        user: {
          id: req.user.id,
          name: req.user.name,
          email: req.user.email,
          address: req.user.address,
          role: req.user.role,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { user, token } = await authService.changePassword(req.user.id, {
      currentPassword: req.body.currentPassword,
      newPassword: req.body.newPassword,
    });
    // Issue a fresh JWT for the new token_version so all prior tokens are invalidated
    setAuthCookies(res, token);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Password updated successfully.',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

function getCsrfToken(req, res) {
  const existing = req.cookies?.[config.csrf.cookieName];
  const csrfToken = existing || generateCsrfToken();
  if (!existing) {
    res.cookie(config.csrf.cookieName, csrfToken, getCsrfCookieOptions());
  }
  return sendSuccess(res, {
    statusCode: 200,
    message: 'CSRF token issued.',
    data: { csrfToken },
  });
}

module.exports = {
  register,
  login,
  logout,
  getProfile,
  changePassword,
  getCsrfToken,
};
