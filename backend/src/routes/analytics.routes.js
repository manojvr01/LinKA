import { Router } from 'express';
import {
  handleGetLinkAnalytics,
  handleGetOverview,
} from '../controllers/analytics.controller.js';

const router = Router();

// GET /api/analytics/overview - Global system stats
router.get('/overview', handleGetOverview);

// GET /api/analytics/:code - Detailed telemetry for specific link
router.get('/:code', handleGetLinkAnalytics);

export default router;
