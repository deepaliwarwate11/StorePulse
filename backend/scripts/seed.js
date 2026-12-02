const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const db = require('../src/config/db');
const config = require('../src/config/env');

// Development-only demonstration accounts (all names >= 20 characters)
const DEMO_USERS = [
  {
    name: 'System Administrator Account',
    email: 'admin@storepulse.example',
    password: 'Admin@123',
    address: '100 Corporate Center Drive, Suite 500, Austin, TX 78701',
    role: 'ADMIN',
  },
  {
    name: 'Primary Store Owner Account',
    email: 'owner@storepulse.example',
    password: 'Owner@123',
    address: '142 Orchard Lane, Suite 100, Austin, TX 78701',
    role: 'STORE_OWNER',
  },
  {
    name: 'Second Store Owner Account',
    email: 'owner2@storepulse.example',
    password: 'Owner@123',
    address: '880 Innovation Boulevard, Floor 2, Seattle, WA 98101',
    role: 'STORE_OWNER',
  },
  {
    name: 'Third Store Owner Account',
    email: 'owner3@storepulse.example',
    password: 'Owner@123',
    address: '25 Pier Plaza, Waterfront District, Portland, OR 97204',
    role: 'STORE_OWNER',
  },
  {
    name: 'Regular Customer Account One',
    email: 'user@storepulse.example',
    password: 'User@123',
    address: '415 Maplewood Avenue, Apt 3B, Austin, TX 78704',
    role: 'USER',
  },
  {
    name: 'Regular Customer Account Two',
    email: 'user2@storepulse.example',
    password: 'User@123',
    address: '789 Cedar Park Road, Austin, TX 78745',
    role: 'USER',
  },
  {
    name: 'Regular Customer Account Three',
    email: 'user3@storepulse.example',
    password: 'User@123',
    address: '1210 Pinecrest Street, Seattle, WA 98102',
    role: 'USER',
  },
  {
    name: 'Regular Customer Account Four',
    email: 'user4@storepulse.example',
    password: 'User@123',
    address: '632 Sunset Terrace, Portland, OR 97205',
    role: 'USER',
  },
  {
    name: 'Regular Customer Account Five',
    email: 'user5@storepulse.example',
    password: 'User@123',
    address: '950 Riverfront Way, Portland, OR 97209',
    role: 'USER',
  },
];

async function seedDatabase(saltRounds = config.bcryptSaltRounds) {
  const seedSqlPath = path.resolve(__dirname, '../../database/seed.sql');
  const seedSql = fs.readFileSync(seedSqlPath, 'utf8');

  await db.withTransaction(async (client) => {
    for (const user of DEMO_USERS) {
      const passwordHash = await bcrypt.hash(user.password, saltRounds);
      await client.query(
        `INSERT INTO users (name, email, password_hash, address, role)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (email) DO NOTHING`,
        [user.name, user.email.toLowerCase(), passwordHash, user.address, user.role]
      );
    }

    await client.query(seedSql);
  });

  console.log('Database seeded idempotently with demo users, stores, and ratings.');
}

if (require.main === module) {
  seedDatabase()
    .then(async () => {
      await db.pool.end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Database seeding failed:', err.message || err.code || String(err));
      await db.pool.end();
      process.exit(1);
    });
}

module.exports = { seedDatabase, DEMO_USERS };
