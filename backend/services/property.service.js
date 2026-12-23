/**
 * Logica de business pentru anunțurile publice (separată de rute și de accesul la date).
 */
import { Property } from '../models/Property.js';
import { AppError } from '../utils/AppError.js';
import { latestPriceChange } from '../utils/pricing.js';
import { buildPropertyFilter, buildSort, paginate } from '../utils/propertyQuery.js';

const AGENT_PUBLIC_FIELDS = 'name email';
const CARD_FIELDS =
  'title transactionType propertyType price currency rooms bathrooms area pricePerSqm yearBuilt address location images featured publishedAt priceHistory';

/** Adaugă câmpuri derivate (ultima schimbare de preț) și elimină istoricul complet din carduri. */
const toCard = ({ priceHistory, ...p }) => ({
  ...p,
  images: p.images?.slice(0, 3) ?? [],
  priceChange: latestPriceChange(priceHistory),
});

/**
 * Listarea paginată a anunțurilor publicate, cu filtre și sortare pe server.
 * @returns {{ items: object[], pagination: object }}
 */
export async function listProperties(query) {
  const { page, limit, sort, ...filters } = query;
  const filter = buildPropertyFilter(filters);

  const [items, total] = await Promise.all([
    Property.find(filter)
      .select(CARD_FIELDS)
      .sort(buildSort(sort))
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Property.countDocuments(filter),
  ]);

  return { items: items.map(toCard), pagination: paginate(page, limit, total) };
}

/** Detaliile unei proprietăți publicate (404 dacă nu există sau nu este publicată). */
export async function getPublishedProperty(id) {
  const property = await Property.findOne({ _id: id, status: 'published' })
    .populate('agent', AGENT_PUBLIC_FIELDS)
    .lean();
  if (!property) throw new AppError(404, 'Proprietatea nu a fost găsită');
  return { ...property, priceChange: latestPriceChange(property.priceHistory) };
}

/** Proprietăți similare (același oraș și tip de tranzacție). */
export async function getSimilarProperties(id, limit = 3) {
  const base = await Property.findOne({ _id: id, status: 'published' }).select('address transactionType price').lean();
  if (!base) throw new AppError(404, 'Proprietatea nu a fost găsită');
  const items = await Property.find({
    _id: { $ne: base._id },
    status: 'published',
    transactionType: base.transactionType,
    'address.city': base.address.city,
  })
    .select(CARD_FIELDS)
    .limit(limit)
    .lean();
  return items.map(toCard);
}

/**
 * Comparare: maximum 3 proprietăți publicate, în ordinea cerută.
 * Proprietățile negăsite sunt raportate în `missing`.
 */
export async function compareProperties(ids) {
  const found = await Property.find({ _id: { $in: ids }, status: 'published' })
    .populate('agent', 'name')
    .lean();
  const byId = new Map(found.map((p) => [p._id.toString(), p]));
  const items = ids.filter((id) => byId.has(id)).map((id) => {
    const { priceHistory, ...p } = byId.get(id);
    return { ...p, priceChange: latestPriceChange(priceHistory) };
  });
  if (!items.length) throw new AppError(404, 'Niciuna dintre proprietăți nu a fost găsită');
  return { items, missing: ids.filter((id) => !byId.has(id)) };
}

/** Istoricul prețului unei proprietăți publicate. */
export async function getPriceHistory(id) {
  const property = await Property.findOne({ _id: id, status: 'published' }).select('price priceHistory currency').lean();
  if (!property) throw new AppError(404, 'Proprietatea nu a fost găsită');
  return { currentPrice: property.price, currency: property.currency, history: property.priceHistory };
}

/** Valorile disponibile pentru filtre: orașe cu cartiere și intervale min/max. */
export async function getFacets() {
  const [cities, [stats = {}]] = await Promise.all([
    Property.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$address.city', neighborhoods: { $addToSet: '$address.neighborhood' }, count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]),
    Property.aggregate([
      { $match: { status: 'published' } },
      {
        $group: {
          _id: null,
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
          minArea: { $min: '$area' },
          maxArea: { $max: '$area' },
          minYear: { $min: '$yearBuilt' },
          maxYear: { $max: '$yearBuilt' },
          total: { $sum: 1 },
        },
      },
    ]),
  ]);
  const { _id, ...ranges } = stats;
  return {
    cities: cities.map((c) => ({
      city: c._id,
      count: c.count,
      neighborhoods: c.neighborhoods.filter(Boolean).sort((a, b) => a.localeCompare(b, 'ro')),
    })),
    ranges,
  };
}
