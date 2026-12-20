import { Router } from 'express';
import * as ctrl from '../controllers/property.controller.js';
import { optionalAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', ctrl.listProperties);
router.get('/facets', ctrl.getFacets);
router.get('/compare', ctrl.compareProperties);
router.get('/:id', ctrl.getProperty);
router.get('/:id/similar', ctrl.getSimilarProperties);
router.get('/:id/price-history', ctrl.getPriceHistory);
router.post('/:id/contact', optionalAuth, ctrl.contactAgent);

export default router;
