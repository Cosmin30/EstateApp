import mongoose from 'mongoose';

/** Solicitare de contact trimisă agentului unei proprietăți. */
const contactRequestSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // opțional (vizitator anonim)
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: ['new', 'read', 'answered'], default: 'new' },
  },
  { timestamps: true },
);

export const ContactRequest =
  mongoose.models.ContactRequest ?? mongoose.model('ContactRequest', contactRequestSchema);
