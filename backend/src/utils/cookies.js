const crypto = require('crypto');
const config = require('../config/env');

function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

function getAuthCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProduction,
    path: '/',
    maxAge: config.jwt.cookieMaxAgeMs,
  };
}

function getCsrfCookieOptions() {
  return {
    httpOnly: false, // Readable by frontend Axios interceptor and Postman scripts
    sameSite: 'lax',
    secure: config.isProduction,
    path: '/',
    maxAge: config.jwt.cookieMaxAgeMs,
  };
}

function setAuthCookies(res, jwtToken, csrfToken = generateCsrfToken()) {
  res.cookie(config.jwt.cookieName, jwtToken, getAuthCookieOptions());
  res.cookie(config.csrf.cookieName, csrfToken, getCsrfCookieOptions());
  return csrfToken;
}

function clearAuthCookies(res) {
  res.clearCookie(config.jwt.cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProduction,
    path: '/',
  });
  res.clearCookie(config.csrf.cookieName, {
    httpOnly: false,
    sameSite: 'lax',
    secure: config.isProduction,
    path: '/',
  });
}

module.exports = {
  generateCsrfToken,
  getCsrfCookieOptions,
  setAuthCookies,
  clearAuthCookies,
};
