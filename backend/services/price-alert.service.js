/**
 * Provocare: istoricul prețului + notificare la scădere.
 * Apelat automat din hook-ul post('save') al modelului Property când prețul se schimbă.
 */
import { Favorite } from '../models/Favorite.js';
import { Notification } from '../models/Notification.js';
import { Property } from '../models/Property.js';
import { SavedSearch } from '../models/SavedSearch.js';
import { buildPropertyFilter } from '../utils/propertyQuery.js';
import { dropPercent, isPriceDrop } from '../utils/pricing.js';

const formatPrice = (value, currency = 'EUR') =>
  new Intl.NumberFormat('ro-RO', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);

/**
 * Găsește utilizatorii interesați de o proprietate: cei care au salvat-o la favorite
 * și cei cu o căutare salvată (cu alerte active) care o include.
 * @returns {Map<string, 'favorite'|'saved_search'>}
 */
export async function findInterestedUsers(property) {
  const interested = new Map();

  const favorites = await Favorite.find({ property: property._id }).select('user').lean();
  favorites.forEach((f) => interested.set(f.user.toString(), 'favorite'));

  const searches = await SavedSearch.find({ alertsEnabled: true }).select('user filters').lean();
  for (const s of searches) {
    const key = s.user.toString();
    if (interested.has(key)) continue;
    const matches = await Property.exists({ ...buildPropertyFilter(s.filters), _id: property._id });
    if (matches) interested.set(key, 'saved_search');
  }

  interested.delete(property.agent?.toString()); // agentul nu se notifică pe sine
  return interested;
}

/** Creează notificările pentru o scădere de preț. Întoarce numărul notificărilor create. */
export async function handlePriceChange(property, oldPrice, newPrice) {
  if (!isPriceDrop(oldPrice, newPrice) || property.status !== 'published') return 0;

  const users = await findInterestedUsers(property);
  if (!users.size) return 0;

  const percent = dropPercent(oldPrice, newPrice);
  const docs = [...users].map(([user, reason]) => ({
    user,
    type: 'price_drop',
    property: property._id,
    title: `Preț redus cu ${percent}%`,
    message: `„${property.title}” costă acum ${formatPrice(newPrice, property.currency)} (înainte ${formatPrice(oldPrice, property.currency)}).`,
    data: { oldPrice, newPrice, dropPercent: percent, reason },
  }));
  await Notification.insertMany(docs);
  return docs.length;
}
