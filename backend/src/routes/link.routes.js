import { Router } from 'express';
import {
  handleCreateLink,
  handleListLinks,
  handleDeleteLink,
} from '../controllers/link.controller.js';
import { createLinkLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// POST /api/links - Create a new short link (rate-limited)
router.post('/', createLinkLimiter, handleCreateLink);

// GET /api/links - List all generated links
router.get('/', handleListLinks);

// DELETE /api/links/:code - Delete a short link
router.delete('/:code', handleDeleteLink);

export default router;
