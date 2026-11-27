import { cacheIncr } from '../config/redis.js';

export const createRateLimiter = ({
  windowSeconds = 60,
  maxRequests = 60,
  message = 'Too many requests, please try again later.',
  keyPrefix = 'ratelimit',
}) => {
  return async (req, res, next) => {
    try {
      const clientIp =
        req.headers['x-forwarded-for']?.split(',')[0].trim() ||
        req.socket.remoteAddress ||
        '127.0.0.1';

      const key = `${keyPrefix}:${clientIp}`;
      const requestCount = await cacheIncr(key, windowSeconds);

      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - requestCount));
      res.setHeader('X-RateLimit-Window', `${windowSeconds}s`);

      if (requestCount > maxRequests) {
        return res.status(429).json({
          status: 'error',
          code: 'RATE_LIMIT_EXCEEDED',
          message,
          retryAfter: windowSeconds,
        });
      }

      next();
    } catch (err) {
      // In case of any rate-limiting glitch, fail open to avoid disrupting legitimate users
      console.error('Rate limiter exception:', err.message);
      next();
    }
  };
};

// Common rate limiters
export const createLinkLimiter = createRateLimiter({
  windowSeconds: 60,
  maxRequests: 30, // 30 new links per minute per IP
  message: 'Link creation quota exceeded (30 links/min). Please slow down.',
  keyPrefix: 'ratelimit:createlink',
});

export const redirectLimiter = createRateLimiter({
  windowSeconds: 60,
  maxRequests: 240, // 240 redirects per minute per IP
  message: 'Redirect rate limit reached. Please try again in a moment.',
  keyPrefix: 'ratelimit:redirect',
});
