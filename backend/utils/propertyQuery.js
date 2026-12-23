/**
 * Construirea filtrelor și sortării MongoDB din parametrii de căutare validați.
 * Funcții pure: primesc un obiect, întorc un obiect nou.
 */

/** Escapare pentru folosirea textului utilizatorului într-un RegExp. */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Potrivire exactă, fără diferențe de majuscule (ex. „cluj-napoca” = „Cluj-Napoca”). */
const exactInsensitive = (text) => new RegExp(`^${escapeRegex(text.trim())}$`, 'i');

/** Interval numeric { $gte, $lte } sau undefined dacă nu există limite. */
const range = (min, max) => {
  const r = {};
  if (min !== undefined) r.$gte = min;
  if (max !== undefined) r.$lte = max;
  return Object.keys(r).length ? r : undefined;
};

/**
 * Filtrul pentru anunțurile publice. Se afișează întotdeauna doar cele publicate.
 * @param {object} q parametri validați (vezi validators/propertyValidators.js)
 */
export function buildPropertyFilter(q = {}) {
  const filter = { status: 'published' };

  if (q.transactionType) filter.transactionType = q.transactionType;
  if (q.propertyType) filter.propertyType = q.propertyType;
  if (q.city) filter['address.city'] = exactInsensitive(q.city);
  if (q.neighborhood) filter['address.neighborhood'] = exactInsensitive(q.neighborhood);
  if (q.featured !== undefined) filter.featured = q.featured;
  if ([q.west, q.east, q.south, q.north].every(Number.isFinite)) {
    const { west, east, south, north } = q;
    filter.location = { $geoWithin: { $geometry: { type: 'Polygon', coordinates: [[
      [west, south], [east, south], [east, north], [west, north], [west, south],
    ]] } } };
  }

  const numeric = {
    price: range(q.minPrice, q.maxPrice),
    rooms: range(q.minRooms, q.maxRooms),
    area: range(q.minArea, q.maxArea),
    yearBuilt: range(q.minYear, q.maxYear),
  };
  for (const [field, value] of Object.entries(numeric)) {
    if (value) filter[field] = value;
  }

  if (q.q) {
    const rx = new RegExp(escapeRegex(q.q.trim()), 'i');
    filter.$or = [{ title: rx }, { 'address.street': rx }, { 'address.neighborhood': rx }, { 'address.city': rx }];
  }

  return filter;
}

/** Opțiunile de sortare acceptate de API. */
export const SORT_OPTIONS = Object.freeze({
  newest: { publishedAt: -1, _id: -1 },
  oldest: { publishedAt: 1, _id: 1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: -1 },
  area_asc: { area: 1, _id: 1 },
  area_desc: { area: -1, _id: -1 },
  price_sqm_asc: { pricePerSqm: 1, _id: 1 },
  price_sqm_desc: { pricePerSqm: -1, _id: -1 },
  year_desc: { yearBuilt: -1, _id: -1 },
});

export const buildSort = (sort = 'newest') => SORT_OPTIONS[sort] ?? SORT_OPTIONS.newest;

/** Calculul paginării: skip și numărul total de pagini. */
export const paginate = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});
