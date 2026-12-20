/**
 * Date demonstrative pentru platforma publică: agenți, utilizator demo și anunțuri.
 *
 * - `npm run seed` — reîncarcă datele în baza din MONGODB_URI (ATENȚIE: șterge colecțiile).
 * - `seedIfEmpty()` — folosit de server.js în modul MongoDB în memorie, ca aplicația
 *   să aibă anunțuri imediat după pornire.
 */
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { ContactRequest } from '../models/ContactRequest.js';
import { Favorite } from '../models/Favorite.js';
import { Notification } from '../models/Notification.js';
import { Property } from '../models/Property.js';
import { SavedSearch } from '../models/SavedSearch.js';
import { User } from '../models/User.js';
import { AREAS, FEATURES, IMAGE_SETS, LOCAL_COVERS, STREETS, TITLES, createRandom } from './data.js';

const DAY = 24 * 60 * 60 * 1000;
export const DEMO_PASSWORD = 'Parola123';

/** Construiește N anunțuri deterministe pentru agenții dați. */
export function buildProperties(agents, count = 48, seed = 22) {
  const rnd = createRandom(seed);
  const props = [];

  for (let i = 0; i < count; i += 1) {
    const area = AREAS[i % AREAS.length];
    const kind = rnd.next() < 0.18 ? 'house' : rnd.next() < 0.2 ? 'studio' : 'apartment';
    const transactionType = rnd.next() < 0.32 ? 'rent' : 'sale';
    const rooms = kind === 'studio' ? 1 : kind === 'house' ? rnd.int(3, 6) : rnd.int(1, 4);
    const sqm = kind === 'studio' ? rnd.int(28, 40) : kind === 'house' ? rnd.int(110, 280) : rnd.int(38, 52) + rooms * rnd.int(14, 22);
    const factor = kind === 'house' ? 0.85 : 1;
    const salePrice = Math.round((sqm * area.sqm * factor * (0.85 + rnd.next() * 0.35)) / 500) * 500;
    const price = transactionType === 'rent' ? Math.round((sqm * (area.sqm / 220)) / 10) * 10 : salePrice;
    const covers = kind === 'house' ? LOCAL_COVERS.house : LOCAL_COVERS.apartment;
    const gallery = rnd.sample(kind === 'house' ? IMAGE_SETS.house : IMAGE_SETS.apartment, rnd.int(4, 6));
    // Imaginea principală alternează între fotografiile locale și cele online, pentru varietate.
    const images = i % 2 === 0 ? [covers[(i / 2) % covers.length], ...gallery.slice(1)] : gallery;
    // Istoric de preț: unele anunțuri au avut scăderi (provocarea „istoric preț”).
    // Datele sunt generate înapoi în timp, pornind de la ultima modificare (în trecut).
    const history = [];
    let publishedAt = new Date(Date.now() - rnd.int(1, 90) * DAY);
    if (rnd.next() < 0.35) {
      const steps = rnd.int(1, 3);
      let p = price;
      let when = Date.now() - rnd.int(1, 12) * DAY;
      history.push({ price: p, changedAt: new Date(when) });
      for (let s = 0; s < steps; s += 1) {
        const unit = price < 10_000 ? 10 : 100;
        p = Math.round((p * (1 + rnd.int(2, 8) / 100)) / unit) * unit;
        when -= rnd.int(10, 30) * DAY;
        history.unshift({ price: p, changedAt: new Date(when) });
      }
      publishedAt = history[0].changedAt;
    }

    props.push({
      title: `${rnd.pick(TITLES[kind])} ${kind === 'house' ? '' : `${rooms === 1 ? '' : `${rooms} camere `}`}în ${area.neighborhood}`.replace(/\s+/g, ' ').trim(),
      description:
        `Proprietate ${transactionType === 'sale' ? 'de vânzare' : 'de închiriat'} în zona ${area.neighborhood}, ${area.city}. ` +
        `Are ${rooms} ${rooms === 1 ? 'cameră' : 'camere'}, o suprafață utilă de ${sqm} m² și finisaje de calitate. ` +
        'Zonă liniștită, cu acces rapid la transport în comun, magazine, școli și spații verzi. ' +
        'Documentația este completă, iar vizionările se pot programa în funcție de disponibilitatea dumneavoastră.',
      transactionType,
      propertyType: kind,
      price,
      rooms,
      bathrooms: Math.max(1, Math.floor(rooms / 2)),
      area: sqm,
      yearBuilt: rnd.next() < 0.45 ? rnd.int(2015, 2025) : rnd.int(1965, 2014),
      floor: kind === 'house' ? 0 : rnd.int(0, 10),
      totalFloors: kind === 'house' ? rnd.int(1, 2) : rnd.int(4, 12),
      address: { city: area.city, neighborhood: area.neighborhood, street: `${rnd.pick(STREETS)} nr. ${rnd.int(1, 120)}` },
      location: {
        type: 'Point',
        coordinates: [area.lng + (rnd.next() - 0.5) * 0.02, area.lat + (rnd.next() - 0.5) * 0.014],
      },
      images: images.map((url, k) => ({ url, alt: `Fotografia ${k + 1}` })),
      features: rnd.sample(FEATURES, rnd.int(3, 7)),
      status: i % 16 === 15 ? 'archived' : i % 16 === 14 ? 'draft' : 'published',
      featured: i % 5 === 0,
      agent: agents[i % agents.length]._id,
      publishedAt,
      ...(history.length ? { priceHistory: history } : {}),
    });
  }
  return props;
}

/** Șterge colecțiile platformei și încarcă datele demo. */
export async function seed() {
  await Promise.all(
    [User, Property, Favorite, SavedSearch, ContactRequest, ContactMessage, Notification].map((m) => m.deleteMany({})),
  );

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const [ana, mihai, demo] = await User.create([
    { name: 'Ana Popescu', email: 'ana.popescu@estatehub.ro', passwordHash, role: 'agent' },
    { name: 'Mihai Ionescu', email: 'mihai.ionescu@estatehub.ro', passwordHash, role: 'agent' },
    { name: 'Utilizator Demo', email: 'demo@estatehub.ro', passwordHash, role: 'user' },
  ]);

  // create() (nu insertMany) ca hook-urile de pre-save să calculeze prețul/m².
  const properties = [];
  for (const data of buildProperties([ana, mihai])) properties.push(await Property.create(data));
  const published = properties.filter((p) => p.status === 'published');

  await Favorite.create(published.slice(0, 4).map((p) => ({ user: demo._id, property: p._id })));
  await SavedSearch.create([
    { user: demo._id, name: 'Apartamente 2 camere Cluj', filters: { transactionType: 'sale', city: 'Cluj-Napoca', minRooms: 2, maxRooms: 2 }, alertsEnabled: true },
    { user: demo._id, name: 'Chirie București sub 700 €', filters: { transactionType: 'rent', city: 'București', maxPrice: 700 }, alertsEnabled: false },
  ]);

  return { users: 3, properties: properties.length, published: published.length };
}

/** Încarcă datele demo doar dacă nu există încă anunțuri (nu șterge nimic). */
export async function seedIfEmpty() {
  if (await Property.exists({})) return null;
  if (await User.exists({ email: { $in: ['demo@estatehub.ro', 'ana.popescu@estatehub.ro', 'mihai.ionescu@estatehub.ro'] } })) return null;
  return seed();
}

// Rulare din linia de comandă: npm run seed
if (import.meta.url === `file://${process.argv[1]}`) {
  if (!env.mongoUri) {
    console.error('Setați MONGODB_URI în .env. (Fără MONGODB_URI, serverul încarcă automat datele demo în memorie.)');
    process.exit(1);
  }
  await connectDB(env.mongoUri);
  await Property.syncIndexes();
  console.log('Seed finalizat:', await seed());
  console.log(`Conturi demo (parola: ${DEMO_PASSWORD}): demo@estatehub.ro, ana.popescu@estatehub.ro, mihai.ionescu@estatehub.ro`);
  await mongoose.disconnect();
}
