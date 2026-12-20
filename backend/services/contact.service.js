import { ContactMessage } from '../models/ContactMessage.js';
import { ContactRequest } from '../models/ContactRequest.js';
import { Property } from '../models/Property.js';
import { AppError } from '../utils/AppError.js';

/**
 * Trimite o solicitare de contact către agentul unei proprietăți publicate.
 * @param {{ userId: string } | undefined} auth utilizatorul autentificat (opțional)
 */
export async function createContactRequest(propertyId, data, auth) {
  const property = await Property.findOne({ _id: propertyId, status: 'published' }).select('agent').lean();
  if (!property) throw new AppError(404, 'Proprietatea nu a fost găsită');
  return ContactRequest.create({ ...data, property: propertyId, agent: property.agent, user: auth?.userId });
}

/** Agentul vede solicitările primite; utilizatorul pe cele trimise. */
export async function listContactRequests(auth) {
  const filter = auth.role === 'agent' ? { agent: auth.userId } : { user: auth.userId };
  return ContactRequest.find(filter).sort({ createdAt: -1 }).populate('property', 'title address price images').lean();
}

/** Doar agentul destinatar poate schimba starea solicitării (403 altfel). */
export async function updateContactRequestStatus(auth, id, status) {
  const request = await ContactRequest.findById(id);
  if (!request) throw new AppError(404, 'Solicitarea nu a fost găsită');
  if (!request.agent.equals(auth.userId)) throw new AppError(403, 'Nu ai drepturi pentru această acțiune.');
  request.status = status;
  return request.save();
}

/** Mesaj din formularul general de contact. */
export const createContactMessage = (data) => ContactMessage.create(data);
