const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const userRepository = require('../repositories/userRepository');
const { conflict, unauthorized, badRequest, notFound } = require('../utils/errors');

function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      tokenVersion: user.token_version ?? user.tokenVersion ?? 0,
    },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    address: user.address,
    role: user.role,
  };
}

async function register({ name, email, address, password }) {
  const existing = await userRepository.existsByEmail(email);
  if (existing) {
    throw conflict('An account with this email address already exists.', [
      { field: 'email', message: 'Email address is already registered.' },
    ]);
  }

  const passwordHash = await bcrypt.hash(password, config.bcryptSaltRounds);
  // Public registration always creates a normal USER account regardless of request payload
  const createdUser = await userRepository.createUser({
    name,
    email,
    passwordHash,
    address,
    role: 'USER',
  });

  return sanitizeUser(createdUser);
}

async function login({ email, password }) {
  const user = await userRepository.findByEmailForLogin(email);
  if (!user) {
    throw unauthorized('Invalid email or password.');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordValid) {
    throw unauthorized('Invalid email or password.');
  }

  const token = signAccessToken(user);
  return {
    user: sanitizeUser(user),
    token,
  };
}

async function changePassword(userId, { currentPassword, newPassword }) {
  const userRecord = await userRepository.findPasswordHashById(userId);
  if (!userRecord) {
    throw notFound('User account not found.');
  }

  const isCurrentValid = await bcrypt.compare(currentPassword, userRecord.password_hash);
  if (!isCurrentValid) {
    throw badRequest('Current password is incorrect.', [
      { field: 'currentPassword', message: 'Current password is incorrect.' },
    ]);
  }

  const isSameAsCurrent = await bcrypt.compare(newPassword, userRecord.password_hash);
  if (isSameAsCurrent) {
    throw badRequest('New password must be different from your current password.', [
      { field: 'newPassword', message: 'New password must differ from current password.' },
    ]);
  }

  const newPasswordHash = await bcrypt.hash(newPassword, config.bcryptSaltRounds);
  const updatedUser = await userRepository.updatePasswordAndBumpTokenVersion(userId, newPasswordHash);
  const freshToken = signAccessToken(updatedUser);

  return {
    user: sanitizeUser(updatedUser),
    token: freshToken,
  };
}

module.exports = {
  register,
  login,
  changePassword,
};
