import mongoose from 'mongoose';

/** Notificare în aplicație (ex. scăderea prețului unei proprietăți urmărite). */
const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['price_drop'], required: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
    title: { type: String, required: true },
    message: { type: String, required: true },
    data: { oldPrice: Number, newPrice: Number, dropPercent: Number, reason: String },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
);

notificationSchema.index({ user: 1, read: 1, createdAt: -1 });

export const Notification =
  mongoose.models.Notification ?? mongoose.model('Notification', notificationSchema);
