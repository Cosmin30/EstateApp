import { Router } from 'express';
import {
  contactRequestRoutes,
  contactRoutes,
  favoriteRoutes,
  notificationRoutes,
  savedSearchRoutes,
} from './account.routes.js';
import authRoutes from './auth.routes.js';
import propertyRoutes from './property.routes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      service: 'estatehub-api',
      status: 'ok',
    },
  });
});

router.use('/auth', authRoutes);

// Platforma publică și contul de utilizator (Teodor)
router.use('/properties', propertyRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/saved-searches', savedSearchRoutes);
router.use('/notifications', notificationRoutes);
router.use('/contact-requests', contactRequestRoutes);
router.use('/contact', contactRoutes);

export default router;
