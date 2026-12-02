const app = require('./app');
const config = require('./config/env');
const db = require('./config/db');

let server;

async function startServer() {
  try {
    await db.checkConnection();
    server = app.listen(config.port, () => {
      console.log(`StorePulse backend listening on port ${config.port} (${config.nodeEnv})`);
    });
  } catch (err) {
    console.error('Failed to start server due to database connection error:', err.message);
    process.exit(1);
  }
}

function shutdown(signal) {
  console.log(`${signal} received. Shutting down StorePulse server...`);
  if (server) {
    server.close(async () => {
      await db.pool.end();
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
