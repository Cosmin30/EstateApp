/**
 * Demonstrație pentru provocarea „notificare la scăderea prețului”.
 * Scade prețul unei proprietăți (implicit: prima favorită a contului demo) și
 * declanșează notificările prin hook-ul modelului — exact ca la editarea din panoul agentului.
 *
 * Rulare: npm run demo:price-drop -- [propertyId] [procent]
 */
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Favorite } from '../models/Favorite.js';
import { Notification } from '../models/Notification.js';
import { Property } from '../models/Property.js';
import { User } from '../models/User.js';

if (!env.mongoUri) {
  console.error('Setați MONGODB_URI în .env (scriptul are nevoie de o bază de date persistentă).');
  process.exit(1);
}
await connectDB(env.mongoUri);
const [, , idArg, percentArg = '5'] = process.argv;

let propertyId = idArg;
if (!propertyId) {
  const demo = await User.findOne({ email: 'demo@estatehub.ro' });
  propertyId = (await Favorite.findOne({ user: demo?._id }))?.property;
}
const property = propertyId && (await Property.findById(propertyId));
if (!property) {
  console.error('Proprietatea nu a fost găsită. Rulați întâi `npm run seed`.');
  process.exit(1);
}

const before = await Notification.countDocuments();
const oldPrice = property.price;
const unit = oldPrice < 10_000 ? 10 : 100; // chiriile se rotunjesc la 10 €
property.price = Math.round((oldPrice * (1 - Number(percentArg) / 100)) / unit) * unit;
await property.save();
const created = (await Notification.countDocuments()) - before;

console.log(`„${property.title}”: ${oldPrice} → ${property.price} ${property.currency}; notificări create: ${created}`);
await mongoose.disconnect();
