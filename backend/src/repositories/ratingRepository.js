const db = require('../config/db');
const { parsePaginationAndSort, buildPaginationMeta } = require('../utils/pagination');

const MY_RATINGS_SORT_COLUMNS = {
  store_name: 's.name',
  rating: 'ur.rating',
  average_rating: 'AVG(r.rating)',
  updated_at: 'ur.updated_at',
};

const OWNER_RATINGS_SORT_COLUMNS = {
  customer_name: 'u.name',
  rating: 'r.rating',
  created_at: 'r.created_at',
  updated_at: 'r.updated_at',
};

function escapeLike(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

async function createRating({ userId, storeId, rating }) {
  const result = await db.query(
    `INSERT INTO ratings (user_id, store_id, rating)
     VALUES ($1, $2, $3)
     RETURNING id, user_id, store_id, rating, created_at, updated_at`,
    [userId, storeId, rating]
  );
  return result.rows[0];
}

async function updateRating({ userId, storeId, rating }) {
  const result = await db.query(
    `UPDATE ratings
     SET rating = $1
     WHERE user_id = $2 AND store_id = $3
     RETURNING id, user_id, store_id, rating, created_at, updated_at`,
    [rating, userId, storeId]
  );
  return result.rows[0] || null;
}

async function listRatingsByUser(userId, filters) {
  const { page, limit, offset, sortColumn, sortOrder } = parsePaginationAndSort(
    filters,
    MY_RATINGS_SORT_COLUMNS,
    'updated_at',
    'desc'
  );

  const conditions = ['ur.user_id = $1'];
  const params = [userId];

  if (filters.search) {
    params.push(`%${escapeLike(filters.search)}%`);
    conditions.push(`(s.name ILIKE $${params.length} ESCAPE '\\' OR s.address ILIKE $${params.length} ESCAPE '\\')`);
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;

  const countQuery = `
    SELECT COUNT(*)::int AS total
    FROM ratings ur
    JOIN stores s ON s.id = ur.store_id
    ${whereClause}
  `;
  const countResult = await db.query(countQuery, params);
  const totalRecords = countResult.rows[0].total;

  const dataParams = [...params, limit, offset];
  const dataQuery = `
    SELECT
      ur.id,
      s.id AS store_id,
      s.name AS store_name,
      s.address AS store_address,
      ur.rating AS user_rating,
      ROUND(AVG(r.rating)::numeric, 2)::float AS average_rating,
      COUNT(r.id)::int AS total_ratings,
      ur.created_at,
      ur.updated_at
    FROM ratings ur
    JOIN stores s ON s.id = ur.store_id
    LEFT JOIN ratings r ON r.store_id = s.id
    ${whereClause}
    GROUP BY ur.id, s.id
    ORDER BY ${sortColumn} ${sortOrder}, ur.id ASC
    LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}
  `;

  const dataResult = await db.query(dataQuery, dataParams);

  return {
    items: dataResult.rows.map((row) => ({
      id: row.id,
      storeId: row.store_id,
      storeName: row.store_name,
      storeAddress: row.store_address,
      userRating: row.user_rating,
      averageRating: row.average_rating,
      totalRatings: row.total_ratings,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
    pagination: buildPaginationMeta(page, limit, totalRecords),
  };
}

async function listRatingsForStore(storeId, filters) {
  const { page, limit, offset, sortColumn, sortOrder } = parsePaginationAndSort(
    filters,
    OWNER_RATINGS_SORT_COLUMNS,
    'updated_at',
    'desc'
  );

  const conditions = ['r.store_id = $1'];
  const params = [storeId];

  if (filters.search) {
    params.push(`%${escapeLike(filters.search)}%`);
    conditions.push(`u.name ILIKE $${params.length} ESCAPE '\\'`);
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;

  const countQuery = `
    SELECT COUNT(*)::int AS total
    FROM ratings r
    JOIN users u ON u.id = r.user_id
    ${whereClause}
  `;
  const countResult = await db.query(countQuery, params);
  const totalRecords = countResult.rows[0].total;

  const dataParams = [...params, limit, offset];
  const dataQuery = `
    SELECT
      r.id,
      u.name AS customer_name,
      r.rating,
      r.created_at,
      r.updated_at
    FROM ratings r
    JOIN users u ON u.id = r.user_id
    ${whereClause}
    ORDER BY ${sortColumn} ${sortOrder}, r.id ASC
    LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}
  `;

  const dataResult = await db.query(dataQuery, dataParams);

  return {
    items: dataResult.rows.map((row) => ({
      id: row.id,
      customerName: row.customer_name,
      rating: row.rating,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
    pagination: buildPaginationMeta(page, limit, totalRecords),
  };
}

module.exports = {
  createRating,
  updateRating,
  listRatingsByUser,
  listRatingsForStore,
};
