const path = require('path');
const dotenv = require('dotenv');

// Load .env from backend root (never overwrite explicitly provided process.env vars)
const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
dotenv.config({ path: path.resolve(__dirname, '../../', envFile) });
// Fallback to .env in test mode if .env.test does not exist
if (process.env.NODE_ENV === 'test') {
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
}

const isProduction = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

const jwtSecret =
  process.env.JWT_SECRET ||
  (isTest ? 'storepulse-test-only-jwt-secret-key-at-least-32-chars' : '');

if (!jwtSecret) {
  throw new Error('JWT_SECRET environment variable is required.');
}

const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  isTest,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'storepulse_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
  },
  jwt: {
    secret: jwtSecret,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    cookieName: 'storepulse_token',
    cookieMaxAgeMs: 60 * 60 * 1000, // 1 hour matching default JWT_EXPIRES_IN
  },
  csrf: {
    cookieName: 'XSRF-TOKEN',
    headerName: 'x-csrf-token',
  },
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  bcryptSaltRounds: isTest ? 4 : 10,
};

module.exports = config;
