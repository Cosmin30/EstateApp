import { SavedSearch } from '../models/SavedSearch.js';
import { Property } from '../models/Property.js';
import { AppError } from '../utils/AppError.js';
import { buildPropertyFilter } from '../utils/propertyQuery.js';

/** Elimină câmpurile nedefinite, ca filtrele salvate să fie compacte. */
const compact = (obj = {}) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== ''));

/** Caută și verifică apartenența unei căutări salvate. */
async function findOwned(userId, id) {
  const search = await SavedSearch.findById(id);
  if (!search) throw new AppError(404, 'Căutarea salvată nu a fost găsită');
  if (!search.user.equals(userId)) throw new AppError(403, 'Nu ai drepturi pentru această acțiune.');
  return search;
}

/** Lista căutărilor salvate, fiecare cu numărul curent de rezultate. */
export async function listSavedSearches(userId) {
  const searches = await SavedSearch.find({ user: userId }).sort({ createdAt: -1 }).lean();
  return Promise.all(
    searches.map(async (s) => ({ ...s, resultCount: await Property.countDocuments(buildPropertyFilter(s.filters)) })),
  );
}

export async function createSavedSearch(userId, { name, filters, alertsEnabled }) {
  if (await SavedSearch.exists({ user: userId, name })) {
    throw new AppError(409, 'Există deja o căutare salvată cu acest nume');
  }
  return SavedSearch.create({ user: userId, name, filters: compact(filters), alertsEnabled });
}

export async function updateSavedSearch(userId, id, changes) {
  const search = await findOwned(userId, id);
  if (changes.name && changes.name !== search.name && (await SavedSearch.exists({ user: userId, name: changes.name }))) {
    throw new AppError(409, 'Există deja o căutare salvată cu acest nume');
  }
  if (changes.name !== undefined) search.name = changes.name;
  if (changes.filters !== undefined) search.filters = compact(changes.filters);
  if (changes.alertsEnabled !== undefined) search.alertsEnabled = changes.alertsEnabled;
  return search.save();
}

/** Marchează căutarea ca folosită și întoarce filtrele pentru refolosire. */
export async function useSavedSearch(userId, id) {
  const search = await findOwned(userId, id);
  search.lastUsedAt = new Date();
  await search.save();
  return search;
}

export async function deleteSavedSearch(userId, id) {
  const search = await findOwned(userId, id);
  await search.deleteOne();
}
