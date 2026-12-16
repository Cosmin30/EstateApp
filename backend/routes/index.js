import { Router } from 'express';
import authRoutes from './auth.routes.js';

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

export default router;
