const { AppError } = require('./validators');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

function parsePositiveInt(rawValue, fallback, fieldName) {
  if (rawValue === undefined || rawValue === null || rawValue === '') {
    return fallback;
  }
  const parsed = Number(rawValue);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new AppError(`قيمة ${fieldName} غير صالحة، يجب أن تكون عددًا صحيحًا موجبًا`, 400);
  }
  return parsed;
}

function parsePaginationParams(query = {}, options = {}) {
  const defaultLimit = options.defaultLimit || DEFAULT_LIMIT;
  const maxLimit = options.maxLimit || MAX_LIMIT;

  const page = parsePositiveInt(query.page, DEFAULT_PAGE, 'page');
  const requestedLimit = parsePositiveInt(query.limit, defaultLimit, 'limit');
  const limit = Math.min(requestedLimit, maxLimit);

  return { page, limit };
}

function buildPaginationMeta({ page, limit, totalItems }) {
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);
  return {
    currentPage: page,
    pageSize: limit,
    totalItems,
    totalPages,
    hasNextPage: totalPages > 0 && page < totalPages,
    hasPreviousPage: totalPages > 0 && page > 1
  };
}

async function paginateQuery(Model, filter = {}, options = {}) {
  const page = options.page || DEFAULT_PAGE;
  const limit = options.limit || DEFAULT_LIMIT;
  const sort = options.sort || { createdAt: -1 };
  const skip = (page - 1) * limit;

  let findQuery = Model.find(filter).sort(sort).skip(skip).limit(limit);
  if (options.select) {
    findQuery = findQuery.select(options.select);
  }
  if (options.populate) {
    findQuery = findQuery.populate(options.populate);
  }

  const [items, totalItems] = await Promise.all([
    findQuery.lean(),
    Model.countDocuments(filter)
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ page, limit, totalItems })
  };
}

module.exports = {
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
  parsePaginationParams,
  buildPaginationMeta,
  paginateQuery
};
