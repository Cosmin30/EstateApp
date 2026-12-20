/** Rutele contului de utilizator — toate cer autentificare JWT. */
import { Router } from 'express';
import * as ctrl from '../controllers/account.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

export const favoriteRoutes = Router()
  .use(requireAuth)
  .get('/', ctrl.listFavorites)
  .get('/ids', ctrl.listFavoriteIds)
  .post('/', ctrl.addFavorite)
  .delete('/:propertyId', ctrl.removeFavorite);

export const savedSearchRoutes = Router()
  .use(requireAuth)
  .get('/', ctrl.listSavedSearches)
  .post('/', ctrl.createSavedSearch)
  .patch('/:id', ctrl.updateSavedSearch)
  .post('/:id/use', ctrl.useSavedSearch)
  .delete('/:id', ctrl.deleteSavedSearch);

export const notificationRoutes = Router()
  .use(requireAuth)
  .get('/', ctrl.listNotifications)
  .patch('/read-all', ctrl.markAllNotificationsRead)
  .patch('/:id/read', ctrl.markNotificationRead);

export const contactRequestRoutes = Router()
  .use(requireAuth)
  .get('/', ctrl.listContactRequests)
  .patch('/:id', ctrl.updateContactRequest);

/** Formularul general de contact (public). */
export const contactRoutes = Router().post('/', ctrl.sendContactMessage);
