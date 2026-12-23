/** API-urile contului de utilizator: favorite, căutări salvate, notificări, contact. */
import { api } from './client'
import type { AppNotification, FavoriteItem, PropertyFilters, SavedSearch } from '../types/property'

// Favorite
export const fetchFavorites = async () => (await api.get<{ data: FavoriteItem[] }>('/favorites')).data.data
export const fetchFavoriteIds = async () => (await api.get<{ data: string[] }>('/favorites/ids')).data.data
export const addFavorite = (propertyId: string) => api.post('/favorites', { propertyId })
export const removeFavorite = (propertyId: string) => api.delete(`/favorites/${propertyId}`)

// Căutări salvate
export const fetchSavedSearches = async () => (await api.get<{ data: SavedSearch[] }>('/saved-searches')).data.data
export const createSavedSearch = async (body: { name: string; filters: PropertyFilters; alertsEnabled: boolean }) =>
  (await api.post<{ data: SavedSearch }>('/saved-searches', body)).data.data
export const updateSavedSearch = async (id: string, body: Partial<Pick<SavedSearch, 'name' | 'filters' | 'alertsEnabled'>>) =>
  (await api.patch<{ data: SavedSearch }>(`/saved-searches/${id}`, body)).data.data
export const markSavedSearchUsed = async (id: string) =>
  (await api.post<{ data: SavedSearch }>(`/saved-searches/${id}/use`)).data.data
export const deleteSavedSearch = (id: string) => api.delete(`/saved-searches/${id}`)

// Notificări
export const fetchNotifications = async () =>
  (await api.get<{ data: AppNotification[]; unread: number }>('/notifications')).data
export const markNotificationRead = (id: string) => api.patch(`/notifications/${id}/read`)
export const markAllNotificationsRead = () => api.patch('/notifications/read-all')

// Contact general
export const sendContactMessage = async (body: { name: string; email: string; subject: string; message: string }) =>
  (await api.post<{ message: string }>('/contact', body)).data
