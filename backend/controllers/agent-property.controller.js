import { Property } from '../models/Property.js';
import { AppError } from '../utils/AppError.js';
import { idParams } from '../validators/common.validators.js';
import { agentPropertyBody, agentPropertyUpdate } from '../validators/agent-property.validators.js';
import { parseOrThrow } from '../validators/validate.js';

export function agentId(req) {
  if (req.auth.role !== 'agent') throw new AppError(403, 'Este necesar un cont de agent.');
  return req.auth.userId;
}
async function ownProperty(req) {
  const agent = agentId(req);
  const { id } = parseOrThrow(idParams, req.params);
  const property = await Property.findOne({ _id: id, agent });
  if (!property) throw new AppError(404, 'Anunțul nu a fost găsit.');
  return property;
}
export async function list(req, res) {
  const data = await Property.find({ agent: agentId(req) }).sort({ updatedAt: -1 }).lean();
  res.json({ success: true, data });
}
export async function get(req, res) {
  res.json({ success: true, data: await ownProperty(req) });
}
export async function create(req, res) {
  const agent = agentId(req);
  const body = parseOrThrow(agentPropertyBody, req.body);
  const data = await Property.create({ ...body, agent });
  res.status(201).json({ success: true, data });
}
export async function update(req, res) {
  const property = await ownProperty(req);
  const body = parseOrThrow(agentPropertyUpdate, req.body);
  const changes = Object.fromEntries(Object.entries(body).filter(([key]) => Object.hasOwn(req.body, key)));
  for (const key of ['yearBuilt', 'floor', 'totalFloors']) {
    if (changes[key] === null) changes[key] = undefined;
  }
  property.set(changes);
  await property.save();
  res.json({ success: true, data: property });
}
