import mongoose from 'mongoose';

/**
 * Căutare salvată: aceleași filtre acceptate de GET /api/properties.
 * `alertsEnabled` = utilizatorul primește notificare când o proprietate care
 * corespunde filtrelor își scade prețul.
 */
const savedSearchSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    filters: { type: mongoose.Schema.Types.Mixed, default: {} },
    alertsEnabled: { type: Boolean, default: true },
    lastUsedAt: { type: Date },
  },
  { timestamps: true, minimize: false },
);

savedSearchSchema.index({ user: 1, name: 1 }, { unique: true });

export const SavedSearch = mongoose.models.SavedSearch ?? mongoose.model('SavedSearch', savedSearchSchema);
