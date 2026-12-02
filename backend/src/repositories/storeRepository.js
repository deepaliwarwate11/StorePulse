const db = require('../config/db');
const { parsePaginationAndSort, buildPaginationMeta } = require('../utils/pagination');

const ADMIN_STORE_SORT_COLUMNS = {
  name: 's.name',
  email: 's.email',
  address: 's.address',
  average_rating: 'AVG(r.rating)',
  owner_name: 'u.name',
  created_at: 's.created_at',
};

const PUBLIC_STORE_SORT_COLUMNS = {
  name: 's.name',
  average_rating: 'AVG(r.rating)',
  created_at: 's.created_at',
};

function escapeLike(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

async function getAdminDashboardStats() {
  const result = await db.query(`
    SELECT
      (SELECT COUNT(*)::int FROM users) AS total_users,
      (SELECT COUNT(*)::int FROM stores) AS total_stores,
      (SELECT COUNT(*)::int FROM ratings) AS total_ratings
  `);
  const row = result.rows[0];
  return {
    totalUsers: row.total_users,
    totalStores: row.total_stores,
    totalRatings: row.total_ratings,
  };
}

async function createStore({ name, email, address, ownerId }) {
  const result = await db.query(
    `INSERT INTO stores (name, email, address, owner_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, address, owner_id, created_at`,
    [name, email, address, ownerId]
  );
  return result.rows[0];
}

async function findStoreByOwnerId(ownerId) {
  const result = await db.query(
    `SELECT id, name, email, address, owner_id, created_at
     FROM stores
     WHERE owner_id = $1`,
    [ownerId]
  );
  return result.rows[0] || null;
}

async function existsById(storeId) {
  const result = await db.query('SELECT 1 FROM stores WHERE id = $1', [storeId]);
  return result.rowCount > 0;
}

async function listStoresForAdmin(filters) {
  const { page, limit, offset, sortColumn, sortOrder } = parsePaginationAndSort(
    filters,
    ADMIN_STORE_SORT_COLUMNS,
    'created_at',
    'desc'
  );

  const conditions = [];
  const params = [];

  if (filters.name) {
    params.push(`%${escapeLike(filters.name)}%`);
    conditions.push(`s.name ILIKE $${params.length} ESCAPE '\\'`);
  }
  if (filters.email) {
    params.push(`%${escapeLike(filters.email)}%`);
    conditions.push(`s.email ILIKE $${params.length} ESCAPE '\\'`);
  }
  if (filters.address) {
    params.push(`%${escapeLike(filters.address)}%`);
    conditions.push(`s.address ILIKE $${params.length} ESCAPE '\\'`);
  }
  if (filters.owner) {
    params.push(`%${escapeLike(filters.owner)}%`);
    conditions.push(`(u.name ILIKE $${params.length} ESCAPE '\\' OR u.email ILIKE $${params.length} ESCAPE '\\')`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const countQuery = `
    SELECT COUNT(*)::int AS total
    FROM stores s
    JOIN users u ON u.id = s.owner_id
    ${whereClause}
  `;
  const countResult = await db.query(countQuery, params);
  const totalRecords = countResult.rows[0].total;

  const orderByNulls = sortColumn === 'AVG(r.rating)' ? ' NULLS LAST' : '';
  const dataParams = [...params, limit, offset];
  const dataQuery = `
    SELECT
      s.id,
      s.name,
      s.email,
      s.address,
      s.owner_id,
      u.name AS owner_name,
      u.email AS owner_email,
      ROUND(AVG(r.rating)::numeric, 2)::float AS average_rating,
      COUNT(r.id)::int AS total_ratings,
      s.created_at
    FROM stores s
    JOIN users u ON u.id = s.owner_id
    LEFT JOIN ratings r ON r.store_id = s.id
    ${whereClause}
    GROUP BY s.id, u.id
    ORDER BY ${sortColumn} ${sortOrder}${orderByNulls}, s.id ASC
    LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}
  `;

  const dataResult = await db.query(dataQuery, dataParams);

  return {
    items: dataResult.rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      address: row.address,
      ownerId: row.owner_id,
      ownerName: row.owner_name,
      ownerEmail: row.owner_email,
      averageRating: row.average_rating,
      totalRatings: row.total_ratings,
      createdAt: row.created_at,
    })),
    pagination: buildPaginationMeta(page, limit, totalRecords),
  };
}

async function findStoreDetailsForAdmin(storeId) {
  const result = await db.query(
    `SELECT
       s.id,
       s.name,
       s.email,
       s.address,
       s.owner_id,
       u.name AS owner_name,
       u.email AS owner_email,
       ROUND(AVG(r.rating)::numeric, 2)::float AS average_rating,
       COUNT(r.id)::int AS total_ratings,
       s.created_at
     FROM stores s
     JOIN users u ON u.id = s.owner_id
     LEFT JOIN ratings r ON r.store_id = s.id
     WHERE s.id = $1
     GROUP BY s.id, u.id`,
    [storeId]
  );

  const row = result.rows[0];
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    address: row.address,
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    ownerEmail: row.owner_email,
    averageRating: row.average_rating,
    totalRatings: row.total_ratings,
    createdAt: row.created_at,
  };
}

async function listStoresForUser(userId, filters) {
  const { page, limit, offset, sortColumn, sortOrder } = parsePaginationAndSort(
    filters,
    PUBLIC_STORE_SORT_COLUMNS,
    'name',
    'asc'
  );

  const conditions = [];
  const params = [userId];

  if (filters.search) {
    params.push(`%${escapeLike(filters.search)}%`);
    conditions.push(`(s.name ILIKE $${params.length} ESCAPE '\\' OR s.address ILIKE $${params.length} ESCAPE '\\')`);
  }
  if (filters.name) {
    params.push(`%${escapeLike(filters.name)}%`);
    conditions.push(`s.name ILIKE $${params.length} ESCAPE '\\'`);
  }
  if (filters.address) {
    params.push(`%${escapeLike(filters.address)}%`);
    conditions.push(`s.address ILIKE $${params.length} ESCAPE '\\'`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const filterParams = params.slice(1);
  const countWhereClause = conditions.length > 0
    ? `WHERE ${conditions.map((c) => c.replace(/\$(\d+)/g, (_, n) => `$${Number(n) - 1}`)).join(' AND ')}`
    : '';

  const countResult = await db.query(
    `SELECT COUNT(*)::int AS total FROM stores s ${countWhereClause}`,
    filterParams
  );
  const totalRecords = countResult.rows[0].total;

  const orderByNulls = sortColumn === 'AVG(r.rating)' ? ' NULLS LAST' : '';
  const dataParams = [...params, limit, offset];
  const dataQuery = `
    SELECT
      s.id,
      s.name,
      s.email,
      s.address,
      ROUND(AVG(r.rating)::numeric, 2)::float AS average_rating,
      COUNT(r.id)::int AS total_ratings,
      ur.rating AS user_rating,
      s.created_at
    FROM stores s
    LEFT JOIN ratings r ON r.store_id = s.id
    LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
    ${whereClause}
    GROUP BY s.id, ur.rating
    ORDER BY ${sortColumn} ${sortOrder}${orderByNulls}, s.id ASC
    LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}
  `;

  const dataResult = await db.query(dataQuery, dataParams);

  return {
    items: dataResult.rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      address: row.address,
      averageRating: row.average_rating,
      totalRatings: row.total_ratings,
      userRating: row.user_rating,
      createdAt: row.created_at,
    })),
    pagination: buildPaginationMeta(page, limit, totalRecords),
  };
}

async function findStoreDetailsForUser(storeId, userId) {
  const result = await db.query(
    `SELECT
       s.id,
       s.name,
       s.email,
       s.address,
       ROUND(AVG(r.rating)::numeric, 2)::float AS average_rating,
       COUNT(r.id)::int AS total_ratings,
       ur.rating AS user_rating,
       s.created_at
     FROM stores s
     LEFT JOIN ratings r ON r.store_id = s.id
     LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $2
     WHERE s.id = $1
     GROUP BY s.id, ur.rating`,
    [storeId, userId]
  );

  const row = result.rows[0];
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    address: row.address,
    averageRating: row.average_rating,
    totalRatings: row.total_ratings,
    userRating: row.user_rating,
    createdAt: row.created_at,
  };
}

async function findOwnerStoreDashboard(ownerId) {
  const result = await db.query(
    `SELECT
       s.id,
       s.name,
       s.email,
       s.address,
       ROUND(AVG(r.rating)::numeric, 2)::float AS average_rating,
       COUNT(r.id)::int AS total_ratings,
       s.created_at
     FROM stores s
     LEFT JOIN ratings r ON r.store_id = s.id
     WHERE s.owner_id = $1
     GROUP BY s.id`,
    [ownerId]
  );

  const row = result.rows[0];
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    address: row.address,
    averageRating: row.average_rating,
    totalRatings: row.total_ratings,
    createdAt: row.created_at,
  };
}

module.exports = {
  getAdminDashboardStats,
  createStore,
  findStoreByOwnerId,
  existsById,
  listStoresForAdmin,
  findStoreDetailsForAdmin,
  listStoresForUser,
  findStoreDetailsForUser,
  findOwnerStoreDashboard,
};
