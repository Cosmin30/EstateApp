import { Favorite } from '../models/Favorite.js';
import { Property } from '../models/Property.js';
import { AppError } from '../utils/AppError.js';

const PROPERTY_FIELDS = 'title transactionType propertyType price currency rooms area pricePerSqm address images status';

/** Lista favoritelor utilizatorului; proprietățile nepublicate sunt marcate ca indisponibile. */
export async function listFavorites(userId) {
  const favorites = await Favorite.find({ user: userId })
    .sort({ createdAt: -1 })
    .populate('property', PROPERTY_FIELDS)
    .lean();
  return favorites
    .filter((f) => f.property) // proprietăți șterse definitiv
    .map((f) => ({
      _id: f._id,
      createdAt: f.createdAt,
      available: f.property.status === 'published',
      property: f.property,
    }));
}

/** Doar id-urile proprietăților favorite (pentru marcarea inimioarelor în listă). */
export async function listFavoriteIds(userId) {
  const favs = await Favorite.find({ user: userId }).select('property').lean();
  return favs.map((f) => f.property.toString());
}

/** Adaugă o proprietate publicată la favorite (409 dacă există deja). */
export async function addFavorite(userId, propertyId) {
  const exists = await Property.exists({ _id: propertyId, status: 'published' });
  if (!exists) throw new AppError(404, 'Proprietatea nu a fost găsită');
  const duplicate = await Favorite.exists({ user: userId, property: propertyId });
  if (duplicate) throw new AppError(409, 'Proprietatea este deja la favorite');
  return Favorite.create({ user: userId, property: propertyId });
}

/** Elimină o proprietate de la favorite (404 dacă nu era salvată). */
export async function removeFavorite(userId, propertyId) {
  const result = await Favorite.deleteOne({ user: userId, property: propertyId });
  if (result.deletedCount === 0) throw new AppError(404, 'Proprietatea nu este la favorite');
}
