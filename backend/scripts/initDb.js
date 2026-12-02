const fs = require('fs');
const path = require('path');
const db = require('../src/config/db');

async function initDatabase() {
  const schemaPath = path.resolve(__dirname, '../../database/schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  await db.query(schemaSql);
  console.log('Database schema initialized successfully.');
}

if (require.main === module) {
  initDatabase()
    .then(async () => {
      await db.pool.end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Database initialization failed:', err.message || err.code || String(err));
      await db.pool.end();
      process.exit(1);
    });
}

module.exports = { initDatabase };
