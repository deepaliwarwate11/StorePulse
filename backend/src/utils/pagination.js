/**
 * Parse and sanitize pagination and sorting parameters using an explicit SQL column allowlist.
 * Never concatenate user input directly into SQL ORDER BY clauses.
 */
function parsePaginationAndSort(query, allowedSortColumns, defaultSortKey = 'created_at', defaultOrder = 'desc') {
  const rawPage = Number.parseInt(query.page, 10);
  const rawLimit = Number.parseInt(query.limit, 10);

  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  const limit = Number.isInteger(rawLimit) && rawLimit >= 1 && rawLimit <= 100 ? rawLimit : 10;
  const offset = (page - 1) * limit;

  const requestedSortBy = typeof query.sortBy === 'string' ? query.sortBy.trim() : defaultSortKey;
  const sortColumn = Object.prototype.hasOwnProperty.call(allowedSortColumns, requestedSortBy)
    ? allowedSortColumns[requestedSortBy]
    : allowedSortColumns[defaultSortKey];

  const requestedOrder = typeof query.sortOrder === 'string' ? query.sortOrder.trim().toLowerCase() : defaultOrder;
  const sortOrder = requestedOrder === 'asc' ? 'ASC' : 'DESC';

  return {
    page,
    limit,
    offset,
    sortColumn,
    sortOrder,
  };
}

function buildPaginationMeta(page, limit, totalRecords) {
  const total = Number(totalRecords) || 0;
  return {
    page,
    limit,
    totalRecords: total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

module.exports = {
  parsePaginationAndSort,
  buildPaginationMeta,
};
