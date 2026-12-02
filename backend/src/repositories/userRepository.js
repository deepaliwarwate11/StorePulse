const db = require('../config/db');
const { parsePaginationAndSort, buildPaginationMeta } = require('../utils/pagination');

const USER_SORT_COLUMNS = {
  name: 'u.name',
  email: 'u.email',
  address: 'u.address',
  role: 'u.role',
  created_at: 'u.created_at',
};

function escapeLike(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

async function findByEmailForLogin(email) {
  const result = await db.query(
    `SELECT id, name, email, password_hash, address, role, token_version
     FROM users
     WHERE email = $1`,
    [email]
  );
  return result.rows[0] || null;
}

async function findAuthUserById(id) {
  const result = await db.query(
    `SELECT id, name, email, address, role, token_version
     FROM users
     WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function findPasswordHashById(id) {
  const result = await db.query(
    `SELECT id, password_hash, token_version
     FROM users
     WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function existsByEmail(email) {
  const result = await db.query('SELECT 1 FROM users WHERE email = $1', [email]);
  return result.rowCount > 0;
}

async function createUser({ name, email, passwordHash, address, role }) {
  const result = await db.query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, email, address, role, created_at`,
    [name, email, passwordHash, address, role]
  );
  return result.rows[0];
}

async function updatePasswordAndBumpTokenVersion(userId, newPasswordHash) {
  const result = await db.query(
    `UPDATE users
     SET password_hash = $1,
         token_version = token_version + 1
     WHERE id = $2
     RETURNING id, name, email, address, role, token_version`,
    [newPasswordHash, userId]
  );
  return result.rows[0] || null;
}

async function listUsers(filters) {
  const { page, limit, offset, sortColumn, sortOrder } = parsePaginationAndSort(
    filters,
    USER_SORT_COLUMNS,
    'created_at',
    'desc'
  );

  const conditions = [];
  const params = [];

  if (filters.name) {
    params.push(`%${escapeLike(filters.name)}%`);
    conditions.push(`u.name ILIKE $${params.length} ESCAPE '\\'`);
  }
  if (filters.email) {
    params.push(`%${escapeLike(filters.email)}%`);
    conditions.push(`u.email ILIKE $${params.length} ESCAPE '\\'`);
  }
  if (filters.address) {
    params.push(`%${escapeLike(filters.address)}%`);
    conditions.push(`u.address ILIKE $${params.length} ESCAPE '\\'`);
  }
  if (filters.role) {
    params.push(filters.role);
    conditions.push(`u.role = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const countQuery = `SELECT COUNT(*)::int AS total FROM users u ${whereClause}`;
  const countResult = await db.query(countQuery, params);
  const totalRecords = countResult.rows[0].total;

  const dataParams = [...params, limit, offset];
  const dataQuery = `
    SELECT u.id, u.name, u.email, u.address, u.role, u.created_at
    FROM users u
    ${whereClause}
    ORDER BY ${sortColumn} ${sortOrder}, u.id ASC
    LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}
  `;

  const dataResult = await db.query(dataQuery, dataParams);

  return {
    items: dataResult.rows,
    pagination: buildPaginationMeta(page, limit, totalRecords),
  };
}

async function findUserDetailsById(id) {
  const result = await db.query(
    `SELECT
       u.id,
       u.name,
       u.email,
       u.address,
       u.role,
       u.created_at,
       s.id AS store_id,
       s.name AS store_name,
       s.email AS store_email,
       s.address AS store_address,
       ROUND(AVG(r.rating)::numeric, 2)::float AS store_average_rating,
       COUNT(r.id)::int AS store_total_ratings
     FROM users u
     LEFT JOIN stores s ON s.owner_id = u.id
     LEFT JOIN ratings r ON r.store_id = s.id
     WHERE u.id = $1
     GROUP BY u.id, s.id`,
    [id]
  );

  const row = result.rows[0];
  if (!row) {
    return null;
  }

  const user = {
    id: row.id,
    name: row.name,
    email: row.email,
    address: row.address,
    role: row.role,
    createdAt: row.created_at,
  };

  if (row.role === 'STORE_OWNER') {
    user.store = row.store_id
      ? {
          id: row.store_id,
          name: row.store_name,
          email: row.store_email,
          address: row.store_address,
          averageRating: row.store_average_rating,
          totalRatings: row.store_total_ratings,
        }
      : null;
  }

  return user;
}

async function findAvailableOwners() {
  const result = await db.query(
    `SELECT u.id, u.name, u.email
     FROM users u
     LEFT JOIN stores s ON s.owner_id = u.id
     WHERE u.role = 'STORE_OWNER' AND s.id IS NULL
     ORDER BY u.name ASC`
  );
  return result.rows;
}

module.exports = {
  findByEmailForLogin,
  findAuthUserById,
  findPasswordHashById,
  existsByEmail,
  createUser,
  updatePasswordAndBumpTokenVersion,
  listUsers,
  findUserDetailsById,
  findAvailableOwners,
};
