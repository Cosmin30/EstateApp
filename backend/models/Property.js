/**
 * Model comun Properties (contract stabilit în echipă).
 *
 * - `location` este GeoJSON Point [lng, lat] cu index 2dsphere (folosit de hartă / căutarea geospațială).
 * - `pricePerSqm` este calculat automat la fiecare salvare (regulă de business).
 * - `priceHistory` se completează automat la creare și la fiecare schimbare de preț; la scădere,
 *   utilizatorii interesați primesc notificări (vezi services/price-alert.service.js).
 *
 * IMPORTANT pentru modulul agentului: schimbarea prețului trebuie făcută prin `doc.save()`
 * (nu `findByIdAndUpdate`) ca hook-urile de istoric și notificare să ruleze.
 */
import mongoose from 'mongoose';
import { pricePerSqm } from '../utils/pricing.js';

export const TRANSACTION_TYPES = ['sale', 'rent'];
export const PROPERTY_TYPES = ['apartment', 'house', 'studio', 'land', 'commercial'];
export const PROPERTY_STATUSES = ['draft', 'published', 'archived'];

const priceHistorySchema = new mongoose.Schema(
  { price: { type: Number, required: true, min: 0 }, changedAt: { type: Date, default: Date.now } },
  { _id: false },
);

const imageSchema = new mongoose.Schema(
  { url: { type: String, required: true }, publicId: String, alt: String },
  { _id: false },
);

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, trim: true, maxlength: 5000, default: '' },
    transactionType: { type: String, enum: TRANSACTION_TYPES, required: true },
    propertyType: { type: String, enum: PROPERTY_TYPES, default: 'apartment' },
    price: {
      type: Number,
      required: true,
      validate: { validator: (v) => v > 0, message: 'Prețul trebuie să fie > 0' },
    },
    currency: { type: String, default: 'EUR' },
    rooms: { type: Number, required: true, min: [1, 'Numărul de camere trebuie să fie ≥ 1'] },
    bathrooms: { type: Number, min: 0, default: 1 },
    area: {
      type: Number,
      required: true,
      validate: { validator: (v) => v > 0, message: 'Suprafața trebuie să fie > 0' },
    },
    pricePerSqm: { type: Number },
    yearBuilt: { type: Number, min: 1800, max: 2100 },
    floor: { type: Number },
    totalFloors: { type: Number },
    address: {
      city: { type: String, required: true, trim: true },
      neighborhood: { type: String, trim: true, default: '' },
      street: { type: String, trim: true, default: '' },
    },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: {
        type: [Number], // [longitudine, latitudine]
        required: true,
        validate: {
          validator: ([lng, lat] = []) =>
            Number.isFinite(lng) && Number.isFinite(lat) && lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90,
          message: 'Coordonate invalide',
        },
      },
    },
    images: {
      type: [imageSchema],
      validate: { validator: (arr) => arr.length <= 10, message: 'Maximum 10 fotografii' },
    },
    features: [{ type: String, trim: true }],
    status: { type: String, enum: PROPERTY_STATUSES, default: 'draft', index: true },
    featured: { type: Boolean, default: false },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    priceHistory: [priceHistorySchema],
    publishedAt: { type: Date },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } },
);

propertySchema.index({ location: '2dsphere' });
propertySchema.index({ status: 1, transactionType: 1, 'address.city': 1, price: 1 });

// Reținem prețul încărcat din baza de date, pentru a detecta schimbările la salvare.
propertySchema.post('init', function rememberPrice() {
  this.$locals.originalPrice = this.price;
});

propertySchema.pre('save', function applyBusinessRules() {
  this.pricePerSqm = pricePerSqm(this.price, this.area);

  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }

  if (this.isNew) {
    if (!this.priceHistory?.length) this.priceHistory = [{ price: this.price, changedAt: new Date() }];
    return;
  }

  const oldPrice = this.$locals.originalPrice;
  if (this.isModified('price') && oldPrice !== undefined && oldPrice !== this.price) {
    this.priceHistory.push({ price: this.price, changedAt: new Date() });
    this.$locals.priceChange = { oldPrice, newPrice: this.price };
  }
});

propertySchema.post('save', async function notifyOnPriceChange(doc) {
  const change = doc.$locals.priceChange;
  doc.$locals.originalPrice = doc.price;
  if (!change) return;
  delete doc.$locals.priceChange;
  // Import dinamic pentru a evita dependențele circulare model <-> serviciu.
  const { handlePriceChange } = await import('../services/price-alert.service.js');
  await handlePriceChange(doc, change.oldPrice, change.newPrice);
});

export const Property = mongoose.models.Property ?? mongoose.model('Property', propertySchema);
