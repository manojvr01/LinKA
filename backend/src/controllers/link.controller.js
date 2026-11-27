import {
  createShortLink,
  resolveShortLink,
  listAllLinks,
  deleteLinkByCode,
} from '../services/link.service.js';
import { recordClickEvent } from '../services/analytics.service.js';
import { validateCreateLinkInput } from '../validators/link.validator.js';

export const handleCreateLink = async (req, res, next) => {
  try {
    const { originalUrl, customAlias, expiresAt } = req.body;
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;

    // Validate request body
    const validation = validateCreateLinkInput({
      originalUrl,
      customAlias,
      expiresAt,
      baseUrl,
    });

    if (!validation.isValid) {
      return res.status(400).json({
        status: 'fail',
        errors: validation.errors,
      });
    }

    const shortLink = await createShortLink({
      originalUrl: originalUrl.trim(),
      customAlias: customAlias ? customAlias.trim() : null,
      expiresAt,
      baseUrl,
    });

    res.status(201).json({
      status: 'success',
      data: shortLink,
    });
  } catch (error) {
    next(error);
  }
};

export const handleListLinks = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 50;
    const search = req.query.search || '';
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;

    const result = await listAllLinks({ page, limit, search, baseUrl });

    res.status(200).json({
      status: 'success',
      data: result.links,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const handleDeleteLink = async (req, res, next) => {
  try {
    const { code } = req.params;
    const deleted = await deleteLinkByCode(code);

    if (!deleted) {
      return res.status(404).json({
        status: 'fail',
        message: `Link with code '${code}' not found.`,
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Link deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export const handleRedirect = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    const { link, fromCache, notFound, isExpired } = await resolveShortLink(shortCode);

    if (notFound) {
      return res.status(404).json({
        status: 'fail',
        message: 'Short link not found or has been removed.',
      });
    }

    if (isExpired) {
      return res.status(410).json({
        status: 'fail',
        message: 'This short link has expired.',
      });
    }

    // Set custom performance header showing whether Redis cache served this redirect
    res.setHeader('X-Cache', fromCache ? 'HIT' : 'MISS');

    // ⚡ Asynchronous non-blocking analytics logging:
    // User gets immediate 302 redirect without waiting for database writes!
    setImmediate(() => {
      recordClickEvent({ link, req });
    });

    // HTTP 302 Found (temporary redirect so analytics tracks every click)
    return res.redirect(302, link.originalUrl);
  } catch (error) {
    next(error);
  }
};
