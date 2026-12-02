process.env.NODE_ENV = 'test';

const fs = require('fs');
const path = require('path');
const request = require('supertest');

const app = require('../src/app');
const db = require('../src/config/db');
const { seedDatabase } = require('../scripts/seed');

function extractCookieValue(setCookieHeaders, cookieName) {
  if (!Array.isArray(setCookieHeaders)) return null;
  for (const header of setCookieHeaders) {
    const match = header.match(new RegExp(`(?:^|;\\s*)${cookieName}=([^;]+)`));
    if (match) return decodeURIComponent(match[1]);
  }
  return null;
}

async function loginAgent(email, password) {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/login').send({ email, password });
  expect(res.status).toBe(200);
  const csrfToken = extractCookieValue(res.headers['set-cookie'], 'XSRF-TOKEN');
  expect(csrfToken).toBeTruthy();
  return { agent, csrfToken, res };
}

describe('StorePulse Backend Integration Test Suite', () => {
  beforeAll(async () => {
    const schemaPath = path.resolve(__dirname, '../../database/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await db.query(schemaSql);
    await seedDatabase(4);
  });

  afterAll(async () => {
    await db.pool.end();
  });

  describe('Health Check', () => {
    test('GET /api/health returns database connectivity status', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.database).toBe('connected');
    });
  });

  describe('Registration & Validation (TC-01 to TC-10, TC-37)', () => {
    const validUser = {
      name: 'Valid Integration Customer Name',
      email: 'Integration.User@Example.COM',
      address: '500 Oakwood Boulevard, Suite 12, Austin, TX 78702',
      password: 'ValidPass@1',
      confirmPassword: 'ValidPass@1',
    };

    test('TC-01: Successful normal user registration normalizes email and hides password hash', async () => {
      const res = await request(app).post('/api/auth/register').send(validUser);
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe('integration.user@example.com');
      expect(res.body.data.user.role).toBe('USER');
      expect(res.body.data.user.password_hash).toBeUndefined();
      expect(res.body.data.user.passwordHash).toBeUndefined();
    });

    test('TC-02: Duplicate email registration is rejected case-insensitively with 409', async () => {
      const res = await request(app).post('/api/auth/register').send({
        ...validUser,
        email: 'integration.user@example.com',
      });
      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    test('TC-03: Name shorter than 20 characters is rejected', async () => {
      const res = await request(app).post('/api/auth/register').send({
        ...validUser,
        name: 'Short Name',
        email: 'short.name@example.com',
      });
      expect(res.status).toBe(400);
      expect(res.body.errors.some((e) => e.field === 'name')).toBe(true);
    });

    test('TC-04: Name longer than 60 characters is rejected', async () => {
      const res = await request(app).post('/api/auth/register').send({
        ...validUser,
        name: 'A'.repeat(61),
        email: 'long.name@example.com',
      });
      expect(res.status).toBe(400);
      expect(res.body.errors.some((e) => e.field === 'name')).toBe(true);
    });

    test('TC-05: Address longer than 400 characters is rejected', async () => {
      const res = await request(app).post('/api/auth/register').send({
        ...validUser,
        address: 'B'.repeat(401),
        email: 'long.address@example.com',
      });
      expect(res.status).toBe(400);
      expect(res.body.errors.some((e) => e.field === 'address')).toBe(true);
    });

    test('TC-06: Password shorter than 8 characters is rejected', async () => {
      const res = await request(app).post('/api/auth/register').send({
        ...validUser,
        password: 'Ab@1',
        confirmPassword: 'Ab@1',
        email: 'short.pass@example.com',
      });
      expect(res.status).toBe(400);
      expect(res.body.errors.some((e) => e.field === 'password')).toBe(true);
    });

    test('TC-07: Password longer than 16 characters is rejected', async () => {
      const res = await request(app).post('/api/auth/register').send({
        ...validUser,
        password: 'Abcdefghijklmnop@1',
        confirmPassword: 'Abcdefghijklmnop@1',
        email: 'long.pass@example.com',
      });
      expect(res.status).toBe(400);
      expect(res.body.errors.some((e) => e.field === 'password')).toBe(true);
    });

    test('TC-08: Password without uppercase letters is rejected', async () => {
      const res = await request(app).post('/api/auth/register').send({
        ...validUser,
        password: 'lowercase@1',
        confirmPassword: 'lowercase@1',
        email: 'noupper@example.com',
      });
      expect(res.status).toBe(400);
      expect(res.body.errors.some((e) => e.field === 'password')).toBe(true);
    });

    test('TC-09: Password without special characters is rejected', async () => {
      const res = await request(app).post('/api/auth/register').send({
        ...validUser,
        password: 'NoSpecial1',
        confirmPassword: 'NoSpecial1',
        email: 'nospecial@example.com',
      });
      expect(res.status).toBe(400);
      expect(res.body.errors.some((e) => e.field === 'password')).toBe(true);
    });

    test('TC-10: Invalid email format is rejected', async () => {
      const res = await request(app).post('/api/auth/register').send({
        ...validUser,
        email: 'invalid-email-format',
      });
      expect(res.status).toBe(400);
      expect(res.body.errors.some((e) => e.field === 'email')).toBe(true);
    });

    test('TC-37: Public registration role manipulation attempt is rejected', async () => {
      const res = await request(app).post('/api/auth/register').send({
        ...validUser,
        email: 'hacker.role@example.com',
        role: 'ADMIN',
      });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Authentication & Authorization (TC-11 to TC-16, TC-34 to TC-36)', () => {
    test('TC-11: Successful administrator login sets HTTP-only cookie', async () => {
      const { res } = await loginAgent('admin@storepulse.example', 'Admin@123');
      expect(res.body.data.user.role).toBe('ADMIN');
      const setCookies = res.headers['set-cookie'].join(';');
      expect(setCookies).toContain('storepulse_token=');
      expect(setCookies).toContain('HttpOnly');
    });

    test('TC-12: Successful normal user login', async () => {
      const { res } = await loginAgent('user@storepulse.example', 'User@123');
      expect(res.body.data.user.role).toBe('USER');
    });

    test('TC-13: Successful store owner login', async () => {
      const { res } = await loginAgent('owner@storepulse.example', 'Owner@123');
      expect(res.body.data.user.role).toBe('STORE_OWNER');
    });

    test('TC-14: Incorrect login credentials return 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'user@storepulse.example',
        password: 'WrongPassword@1',
      });
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    test('TC-15: Unauthenticated API access is rejected with 401', async () => {
      const res = await request(app).get('/api/stores');
      expect(res.status).toBe(401);
      const adminRes = await request(app).get('/api/admin/dashboard');
      expect(adminRes.status).toBe(401);
    });

    test('TC-16: Normal user and store owner cannot access administrator APIs (403)', async () => {
      const userSession = await loginAgent('user@storepulse.example', 'User@123');
      const userAdminRes = await userSession.agent.get('/api/admin/dashboard');
      expect(userAdminRes.status).toBe(403);

      const ownerSession = await loginAgent('owner@storepulse.example', 'Owner@123');
      const ownerAdminRes = await ownerSession.agent.get('/api/admin/users');
      expect(ownerAdminRes.status).toBe(403);
    });

    test('TC-34 & TC-35: Change password verifies current password and invalidates previous tokens', async () => {
      // Register a dedicated user for password change testing
      await request(app).post('/api/auth/register').send({
        name: 'Password Change Test User',
        email: 'pwchange.user@example.com',
        address: '101 Testing Lane, Austin, TX 78701',
        password: 'OldPass@123',
        confirmPassword: 'OldPass@123',
      });

      const session = await loginAgent('pwchange.user@example.com', 'OldPass@123');
      const oldAuthCookie = session.res.headers['set-cookie']
        .find((c) => c.startsWith('storepulse_token='))
        .split(';')[0];

      // TC-35: Wrong current password
      const wrongRes = await session.agent
        .patch('/api/auth/change-password')
        .set('X-CSRF-Token', session.csrfToken)
        .send({
          currentPassword: 'WrongOld@1',
          newPassword: 'NewPass@123',
          confirmNewPassword: 'NewPass@123',
        });
      expect(wrongRes.status).toBe(400);

      // TC-34: Successful password change
      const okRes = await session.agent
        .patch('/api/auth/change-password')
        .set('X-CSRF-Token', session.csrfToken)
        .send({
          currentPassword: 'OldPass@123',
          newPassword: 'NewPass@123',
          confirmNewPassword: 'NewPass@123',
        });
      expect(okRes.status).toBe(200);

      // Previous token must be rejected due to token_version bump
      const oldTokenCheck = await request(app)
        .get('/api/auth/me')
        .set('Cookie', oldAuthCookie);
      expect(oldTokenCheck.status).toBe(401);

      // Login with new password works
      const newLogin = await loginAgent('pwchange.user@example.com', 'NewPass@123');
      expect(newLogin.res.status).toBe(200);
    });

    test('TC-36: Logout clears cookies and rejects subsequent protected requests', async () => {
      const session = await loginAgent('user2@storepulse.example', 'User@123');
      const logoutRes = await session.agent
        .post('/api/auth/logout')
        .set('X-CSRF-Token', session.csrfToken);
      expect(logoutRes.status).toBe(200);

      const meRes = await session.agent.get('/api/auth/me');
      expect(meRes.status).toBe(401);
    });
  });

  describe('Administrator Module (TC-17 to TC-22, TC-38)', () => {
    let createdOwnerId;

    test('TC-17: Administrator can create a new normal user and admin user', async () => {
      const admin = await loginAgent('admin@storepulse.example', 'Admin@123');
      const res = await admin.agent
        .post('/api/admin/users')
        .set('X-CSRF-Token', admin.csrfToken)
        .send({
          name: 'Admin Created Normal User',
          email: 'admin.created.user@example.com',
          password: 'UserPass@1',
          address: '300 Congress Avenue, Austin, TX 78701',
          role: 'USER',
        });
      expect(res.status).toBe(201);
      expect(res.body.data.user.role).toBe('USER');
    });

    test('TC-18: Administrator can create a new store owner account', async () => {
      const admin = await loginAgent('admin@storepulse.example', 'Admin@123');
      const res = await admin.agent
        .post('/api/admin/users')
        .set('X-CSRF-Token', admin.csrfToken)
        .send({
          name: 'Fourth Store Owner Account',
          email: 'owner4@storepulse.example',
          password: 'OwnerPass@1',
          address: '450 Market Street, San Francisco, CA 94105',
          role: 'STORE_OWNER',
        });
      expect(res.status).toBe(201);
      expect(res.body.data.user.role).toBe('STORE_OWNER');
      createdOwnerId = res.body.data.user.id;

      const availableRes = await admin.agent.get('/api/admin/available-owners');
      expect(availableRes.status).toBe(200);
      expect(availableRes.body.data.owners.some((o) => o.id === createdOwnerId)).toBe(true);
    });

    test('TC-19: Administrator can create a store assigned to an available store owner', async () => {
      const admin = await loginAgent('admin@storepulse.example', 'Admin@123');
      const res = await admin.agent
        .post('/api/admin/stores')
        .set('X-CSRF-Token', admin.csrfToken)
        .send({
          name: 'Pacific Coast Gourmet Bakery',
          email: 'hello@pacificbakery.example',
          address: '450 Market Street, Suite 10, San Francisco, CA 94105',
          ownerId: createdOwnerId,
        });
      expect(res.status).toBe(201);
      expect(res.body.data.store.ownerId).toBe(createdOwnerId);
    });

    test('TC-20: Duplicate store ownership assignment is rejected with 409', async () => {
      const admin = await loginAgent('admin@storepulse.example', 'Admin@123');
      const res = await admin.agent
        .post('/api/admin/stores')
        .set('X-CSRF-Token', admin.csrfToken)
        .send({
          name: 'Another Bakery Same Owner Store',
          email: 'second@pacificbakery.example',
          address: '451 Market Street, San Francisco, CA 94105',
          ownerId: createdOwnerId,
        });
      expect(res.status).toBe(409);
    });

    test('TC-21: Administrator dashboard count accuracy reflects live database rows', async () => {
      const admin = await loginAgent('admin@storepulse.example', 'Admin@123');
      const res = await admin.agent.get('/api/admin/dashboard');
      expect(res.status).toBe(200);

      const dbCounts = await db.query(`
        SELECT
          (SELECT COUNT(*)::int FROM users) AS total_users,
          (SELECT COUNT(*)::int FROM stores) AS total_stores,
          (SELECT COUNT(*)::int FROM ratings) AS total_ratings
      `);
      expect(res.body.data.totalUsers).toBe(dbCounts.rows[0].total_users);
      expect(res.body.data.totalStores).toBe(dbCounts.rows[0].total_stores);
      expect(res.body.data.totalRatings).toBe(dbCounts.rows[0].total_ratings);
    });

    test('TC-22 & TC-38: User filtering, sorting, and SQL injection resistance', async () => {
      const admin = await loginAgent('admin@storepulse.example', 'Admin@123');

      const filtered = await admin.agent.get(
        '/api/admin/users?role=STORE_OWNER&sortBy=name&sortOrder=asc&page=1&limit=10'
      );
      expect(filtered.status).toBe(200);
      expect(filtered.body.data.items.every((u) => u.role === 'STORE_OWNER')).toBe(true);
      const names = filtered.body.data.items.map((u) => u.name);
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));

      // TC-38: SQL injection attempt in filter and invalid sortBy
      const sqliFilter = await admin.agent.get(
        "/api/admin/users?name=' OR 1=1 --"
      );
      expect(sqliFilter.status).toBe(200);
      expect(sqliFilter.body.data.items.length).toBe(0);

      const sqliSort = await admin.agent.get(
        '/api/admin/users?sortBy=name;DROP TABLE users;--'
      );
      expect(sqliSort.status).toBe(400);
    });
  });

  describe('Normal User Store Discovery & Ratings (TC-23 to TC-31, TC-39, TC-40)', () => {
    let unratedStoreId;

    test('TC-23 & TC-40: Store searching, sorting, and listing stores without ratings', async () => {
      const user = await loginAgent('user5@storepulse.example', 'User@123');
      const res = await user.agent.get('/api/stores?sortBy=name&sortOrder=asc&limit=20');
      expect(res.status).toBe(200);

      const harborStore = res.body.data.items.find((s) =>
        s.name.includes('Harbor View Artisan Coffee Roasters')
      );
      expect(harborStore).toBeDefined();
      expect(harborStore.averageRating).toBeNull();
      expect(harborStore.totalRatings).toBe(0);
      expect(harborStore.userRating).toBeNull();
      unratedStoreId = harborStore.id;

      const searchRes = await user.agent.get('/api/stores?search=Portland');
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.data.items.length).toBeGreaterThanOrEqual(1);
      expect(
        searchRes.body.data.items.every(
          (s) => s.address.includes('Portland') || s.name.includes('Portland')
        )
      ).toBe(true);
    });

    test('TC-26, TC-27, TC-28: Rejects rating of 0, >5, decimals, and strings', async () => {
      const user = await loginAgent('user5@storepulse.example', 'User@123');

      for (const badRating of [0, -1, 6, 3.5, '5', null]) {
        const res = await user.agent
          .post(`/api/stores/${unratedStoreId}/ratings`)
          .set('X-CSRF-Token', user.csrfToken)
          .send({ rating: badRating });
        expect(res.status).toBe(400);
      }
    });

    test('TC-24 & TC-25: Successful rating submission and duplicate rating prevention', async () => {
      const user = await loginAgent('user5@storepulse.example', 'User@123');

      const submitRes = await user.agent
        .post(`/api/stores/${unratedStoreId}/ratings`)
        .set('X-CSRF-Token', user.csrfToken)
        .send({ rating: 4 });
      expect(submitRes.status).toBe(201);
      expect(submitRes.body.data.store.userRating).toBe(4);
      expect(submitRes.body.data.store.averageRating).toBe(4);
      expect(submitRes.body.data.store.totalRatings).toBe(1);

      const dupRes = await user.agent
        .post(`/api/stores/${unratedStoreId}/ratings`)
        .set('X-CSRF-Token', user.csrfToken)
        .send({ rating: 5 });
      expect(dupRes.status).toBe(409);
    });

    test('TC-29, TC-30, TC-31: Rating modification updates average while keeping count unchanged', async () => {
      const user4 = await loginAgent('user4@storepulse.example', 'User@123');
      // user4 submits 2 on Harbor View (existing: user5 gave 4 -> avg should become 3.0, count 2)
      const secondRating = await user4.agent
        .post(`/api/stores/${unratedStoreId}/ratings`)
        .set('X-CSRF-Token', user4.csrfToken)
        .send({ rating: 2 });
      expect(secondRating.status).toBe(201);
      expect(secondRating.body.data.store.averageRating).toBe(3);
      expect(secondRating.body.data.store.totalRatings).toBe(2);

      // user4 modifies rating from 2 to 5 -> avg should become (4 + 5) / 2 = 4.5, count stays 2
      const updateRes = await user4.agent
        .put(`/api/stores/${unratedStoreId}/ratings`)
        .set('X-CSRF-Token', user4.csrfToken)
        .send({ rating: 5 });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.store.userRating).toBe(5);
      expect(updateRes.body.data.store.averageRating).toBe(4.5);
      expect(updateRes.body.data.store.totalRatings).toBe(2);
    });

    test('TC-39: Concurrent duplicate rating requests allow only one insertion', async () => {
      const user3 = await loginAgent('user3@storepulse.example', 'User@123');
      const [r1, r2] = await Promise.all([
        user3.agent
          .post(`/api/stores/${unratedStoreId}/ratings`)
          .set('X-CSRF-Token', user3.csrfToken)
          .send({ rating: 5 }),
        user3.agent
          .post(`/api/stores/${unratedStoreId}/ratings`)
          .set('X-CSRF-Token', user3.csrfToken)
          .send({ rating: 3 }),
      ]);

      const statuses = [r1.status, r2.status].sort((a, b) => a - b);
      expect(statuses).toEqual([201, 409]);
    });
  });

  describe('Store Owner Module (TC-32, TC-33)', () => {
    test('TC-32 & TC-33: Store owner sees only their assigned store dashboard and customer ratings', async () => {
      const owner1 = await loginAgent('owner@storepulse.example', 'Owner@123');
      const dashRes = await owner1.agent.get('/api/owner/dashboard');
      expect(dashRes.status).toBe(200);
      expect(dashRes.body.data.hasStore).toBe(true);
      expect(dashRes.body.data.store.name).toBe('Green Valley Fresh Organic Market');

      const ratingsRes = await owner1.agent.get('/api/owner/ratings');
      expect(ratingsRes.status).toBe(200);
      expect(ratingsRes.body.data.items.length).toBe(4);
      // Do not expose unnecessary customer fields like email or address
      expect(ratingsRes.body.data.items[0].email).toBeUndefined();
      expect(ratingsRes.body.data.items[0].address).toBeUndefined();

      // Store owner 2 sees only their own store
      const owner2 = await loginAgent('owner2@storepulse.example', 'Owner@123');
      const dash2 = await owner2.agent.get('/api/owner/dashboard');
      expect(dash2.status).toBe(200);
      expect(dash2.body.data.store.name).toBe('Metro Tech Electronics Superstore');

      // Store owner cannot submit or modify ratings on any store
      const rateAttempt = await owner1.agent
        .post('/api/stores/1/ratings')
        .set('X-CSRF-Token', owner1.csrfToken)
        .send({ rating: 5 });
      expect(rateAttempt.status).toBe(403);
    });
  });
});
