import mongoose from 'mongoose';

/** Proprietate salvată la favorite de un utilizator (perechea user+property este unică). */
const favoriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  },
  { timestamps: true },
);

favoriteSchema.index({ user: 1, property: 1 }, { unique: true });

export const Favorite = mongoose.models.Favorite ?? mongoose.model('Favorite', favoriteSchema);
