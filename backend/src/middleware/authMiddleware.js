const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const userRepository = require('../repositories/userRepository');
const { unauthorized, forbidden } = require('../utils/errors');

/**
 * Authenticate requests using the HTTP-only JWT cookie and validate token_version.
 */
async function authenticate(req, _res, next) {
  try {
    const token = req.cookies?.[config.jwt.cookieName];
    if (!token) {
      return next(unauthorized('Authentication required. Please log in.'));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, config.jwt.secret);
    } catch {
      return next(unauthorized('Invalid or expired session. Please log in again.'));
    }

    const user = await userRepository.findAuthUserById(decoded.sub);
    if (!user || user.token_version !== decoded.tokenVersion) {
      return next(unauthorized('Session has expired. Please log in again.'));
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
      tokenVersion: user.token_version,
    };

    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Enforce role-based authorization on the backend.
 */
function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(unauthorized('Authentication required.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(forbidden('You do not have permission to access this resource.'));
    }
    return next();
  };
}

/**
 * Double-submit cookie CSRF protection for authenticated state-changing requests.
 */
function verifyCsrf(req, _res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  const cookieToken = req.cookies?.[config.csrf.cookieName];
  const headerToken = req.get(config.csrf.headerName);

  if (!cookieToken || !headerToken || typeof cookieToken !== 'string' || typeof headerToken !== 'string') {
    return next(forbidden('Missing CSRF token. Please refresh and try again.'));
  }

  const cookieBuf = Buffer.from(cookieToken, 'utf8');
  const headerBuf = Buffer.from(headerToken, 'utf8');

  if (cookieBuf.length !== headerBuf.length || !crypto.timingSafeEqual(cookieBuf, headerBuf)) {
    return next(forbidden('Invalid CSRF token. Please refresh and try again.'));
  }

  return next();
}

module.exports = {
  authenticate,
  authorize,
  verifyCsrf,
};
