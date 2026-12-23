import mongoose from 'mongoose';
const viewingSchema = new mongoose.Schema({
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startsAt: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  note: { type: String, maxlength: 500, default: '' },
}, { timestamps: true });
viewingSchema.index({ agent: 1, startsAt: 1 }, { unique: true, partialFilterExpression: { status: 'confirmed' } });
export const Viewing = mongoose.model('Viewing', viewingSchema);
