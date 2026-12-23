/**
 * Funcționalitățile contului de utilizator (modul Teodor):
 * favorite, căutări salvate, notificări de preț și solicitări de contact.
 */
import * as contactService from '../services/contact.service.js';
import * as favoriteService from '../services/favorite.service.js';
import * as notificationService from '../services/notification.service.js';
import * as savedSearchService from '../services/saved-search.service.js';
import { idParams } from '../validators/common.validators.js';
import {
  contactMessageBody,
  contactStatusBody,
  favoriteBody,
  favoriteParams,
  savedSearchBody,
  savedSearchPatch,
} from '../validators/user.validators.js';
import { parseOrThrow } from '../validators/validate.js';

const parseId = (req) => parseOrThrow(idParams, req.params).id;

// ---- Favorite ----
export async function listFavorites(req, res) {
  res.json({ success: true, data: await favoriteService.listFavorites(req.auth.userId) });
}
export async function listFavoriteIds(req, res) {
  res.json({ success: true, data: await favoriteService.listFavoriteIds(req.auth.userId) });
}
export async function addFavorite(req, res) {
  const { propertyId } = parseOrThrow(favoriteBody, req.body);
  const favorite = await favoriteService.addFavorite(req.auth.userId, propertyId);
  res.status(201).json({ success: true, message: 'Adăugat la favorite.', data: favorite });
}
export async function removeFavorite(req, res) {
  const { propertyId } = parseOrThrow(favoriteParams, req.params);
  await favoriteService.removeFavorite(req.auth.userId, propertyId);
  res.status(204).end();
}

// ---- Căutări salvate ----
export async function listSavedSearches(req, res) {
  res.json({ success: true, data: await savedSearchService.listSavedSearches(req.auth.userId) });
}
export async function createSavedSearch(req, res) {
  const body = parseOrThrow(savedSearchBody, req.body);
  const search = await savedSearchService.createSavedSearch(req.auth.userId, body);
  res.status(201).json({ success: true, message: 'Căutarea a fost salvată.', data: search });
}
export async function updateSavedSearch(req, res) {
  const body = parseOrThrow(savedSearchPatch, req.body);
  res.json({ success: true, data: await savedSearchService.updateSavedSearch(req.auth.userId, parseId(req), body) });
}
export async function useSavedSearch(req, res) {
  res.json({ success: true, data: await savedSearchService.useSavedSearch(req.auth.userId, parseId(req)) });
}
export async function deleteSavedSearch(req, res) {
  await savedSearchService.deleteSavedSearch(req.auth.userId, parseId(req));
  res.status(204).end();
}

// ---- Notificări ----
export async function listNotifications(req, res) {
  const { items, unread } = await notificationService.listNotifications(req.auth.userId, {
    unreadOnly: req.query.unread === 'true',
  });
  res.json({ success: true, data: items, unread });
}
export async function markNotificationRead(req, res) {
  res.json({ success: true, data: await notificationService.markAsRead(req.auth.userId, parseId(req)) });
}
export async function markAllNotificationsRead(req, res) {
  const updated = await notificationService.markAllAsRead(req.auth.userId);
  res.json({ success: true, data: { updated } });
}

// ---- Solicitări de contact și contact general ----
export async function listContactRequests(req, res) {
  res.json({ success: true, data: await contactService.listContactRequests(req.auth) });
}
export async function updateContactRequest(req, res) {
  const { status } = parseOrThrow(contactStatusBody, req.body);
  res.json({ success: true, data: await contactService.updateContactRequestStatus(req.auth, parseId(req), status) });
}
export async function sendContactMessage(req, res) {
  await contactService.createContactMessage(parseOrThrow(contactMessageBody, req.body));
  res.status(201).json({ success: true, message: 'Mulțumim! Îți răspundem în cel mai scurt timp.' });
}
