import { Notification } from '../models/Notification.js';
import { AppError } from '../utils/AppError.js';

export async function listNotifications(userId, { unreadOnly = false, limit = 30 } = {}) {
  const filter = { user: userId, ...(unreadOnly ? { read: false } : {}) };
  const [items, unread] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('property', 'title images address status')
      .lean(),
    Notification.countDocuments({ user: userId, read: false }),
  ]);
  return { items, unread };
}

export async function markAsRead(userId, id) {
  const notification = await Notification.findById(id);
  if (!notification) throw new AppError(404, 'Notificarea nu a fost găsită');
  if (!notification.user.equals(userId)) throw new AppError(403, 'Nu ai drepturi pentru această acțiune.');
  notification.read = true;
  return notification.save();
}

export async function markAllAsRead(userId) {
  const result = await Notification.updateMany({ user: userId, read: false }, { read: true });
  return result.modifiedCount;
}
