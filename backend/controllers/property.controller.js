/** API public pentru anunțuri (modul Teodor). Doar proprietățile publicate sunt expuse. */
import * as contactService from '../services/contact.service.js';
import * as propertyService from '../services/property.service.js';
import { idParams } from '../validators/common.validators.js';
import { compareQuery, listPropertiesQuery } from '../validators/property.validators.js';
import { contactRequestBody } from '../validators/user.validators.js';
import { parseOrThrow } from '../validators/validate.js';

const parseId = (req) => parseOrThrow(idParams, req.params).id;

/** GET /api/properties — filtre, sortare și paginare pe server. */
export async function listProperties(req, res) {
  const query = parseOrThrow(listPropertiesQuery, req.query, 'Filtrele de căutare nu sunt valide.');
  const { items, pagination } = await propertyService.listProperties(query);
  res.json({ success: true, data: items, pagination });
}

/** GET /api/properties/facets — orașe, cartiere și intervale pentru filtre. */
export async function getFacets(req, res) {
  res.json({ success: true, data: await propertyService.getFacets() });
}

/** GET /api/properties/compare?ids=a,b,c — maximum 3 proprietăți. */
export async function compareProperties(req, res) {
  const { ids } = parseOrThrow(compareQuery, req.query);
  const { items, missing } = await propertyService.compareProperties(ids);
  res.json({ success: true, data: items, missing });
}

/** GET /api/properties/:id */
export async function getProperty(req, res) {
  res.json({ success: true, data: await propertyService.getPublishedProperty(parseId(req)) });
}

/** GET /api/properties/:id/similar */
export async function getSimilarProperties(req, res) {
  res.json({ success: true, data: await propertyService.getSimilarProperties(parseId(req)) });
}

/** GET /api/properties/:id/price-history */
export async function getPriceHistory(req, res) {
  res.json({ success: true, data: await propertyService.getPriceHistory(parseId(req)) });
}

/** POST /api/properties/:id/contact — solicitare către agentul proprietății. */
export async function contactAgent(req, res) {
  const id = parseId(req);
  const body = parseOrThrow(contactRequestBody, req.body);
  const request = await contactService.createContactRequest(id, body, req.auth);
  res.status(201).json({ success: true, message: 'Mesajul a fost trimis agentului.', data: { id: request._id } });
}
