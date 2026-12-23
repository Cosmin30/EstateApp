import { z } from 'zod';
import { Viewing } from '../models/Viewing.js';
import { Property } from '../models/Property.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { idParams } from '../validators/common.validators.js';
import { parseOrThrow } from '../validators/validate.js';
import { toPublicUser } from '../services/auth.service.js';

export async function profile(req, res) {
  const user = await User.findById(req.auth.userId);
  if (!user) throw new AppError(404, 'Contul nu a fost găsit.');
  res.json({ success: true, data: toPublicUser(user) });
}
export async function updateProfile(req, res) {
  const { name } = parseOrThrow(z.object({ name: z.string().trim().min(2).max(80) }), req.body);
  const user = await User.findById(req.auth.userId);
  if (!user) throw new AppError(404, 'Contul nu a fost găsit.');
  user.name = name;
  await user.save();
  res.json({ success: true, data: toPublicUser(user) });
}
export async function requestViewing(req, res) {
  const { id } = parseOrThrow(idParams, req.params);
  const { startsAt, note } = parseOrThrow(z.object({
    startsAt: z.string().datetime(),
    note: z.string().trim().max(500).default(''),
  }), req.body);
  if (new Date(startsAt) <= new Date()) throw new AppError(400, 'Alege o dată viitoare.');
  const property = await Property.findOne({ _id: id, status: 'published' });
  if (!property) throw new AppError(404, 'Anunțul nu a fost găsit.');
  if (property.agent.toString() === req.auth.userId) throw new AppError(400, 'Nu poți programa propria proprietate.');
  const data = await Viewing.create({ property: id, agent: property.agent, requester: req.auth.userId, startsAt, note });
  res.status(201).json({ success: true, data });
}
export async function listViewings(req, res) {
  const data = await Viewing.find({ $or: [{ agent: req.auth.userId }, { requester: req.auth.userId }] })
    .populate('property', 'title address').populate('requester', 'name').populate('agent', 'name').sort({ startsAt: 1 }).lean();
  res.json({ success: true, data });
}
export async function updateViewing(req, res) {
  const { id } = parseOrThrow(idParams, req.params);
  const { status } = parseOrThrow(z.object({ status: z.enum(['confirmed', 'cancelled']) }), req.body);
  const viewing = await Viewing.findOne({ _id: id, $or: [{ agent: req.auth.userId }, { requester: req.auth.userId }] });
  if (!viewing) throw new AppError(404, 'Programarea nu a fost găsită.');
  if (status === 'confirmed' && viewing.agent.toString() !== req.auth.userId) throw new AppError(403, 'Confirmarea aparține agentului.');
  if (viewing.status === 'cancelled' || viewing.startsAt <= new Date()) throw new AppError(400, 'Programarea nu mai poate fi modificată.');
  viewing.status = status;
  try { await viewing.save(); }
  catch (error) {
    if (error?.code === 11000) throw new AppError(409, 'Intervalul este deja confirmat.');
    throw error;
  }
  res.json({ success: true, data: viewing });
}
