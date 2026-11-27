import Link from '../models/Link.js';
import Analytics from '../models/Analytics.js';
import { generateShortCode } from '../utils/generateCode.js';
import { generateQRCode } from '../utils/qrCode.js';
import { cacheGet, cacheSet, cacheDel } from '../config/redis.js';

const CACHE_TTL_SECONDS = 86400; // 24 hours

export const createShortLink = async ({ originalUrl, customAlias, expiresAt, baseUrl }) => {
  let shortCode;

  if (customAlias) {
    const cleanAlias = customAlias.trim();
    // Check if alias is already used
    const existing = await Link.findOne({
      $or: [{ shortCode: cleanAlias }, { customAlias: cleanAlias }],
    });

    if (existing) {
      const error = new Error(`The alias '${cleanAlias}' is already taken. Please choose another.`);
      error.statusCode = 409;
      throw error;
    }
    shortCode = cleanAlias;
  } else {
    // Generate unique short code with collision handling
    let attempts = 0;
    while (attempts < 5) {
      const candidate = generateShortCode(6);
      const existing = await Link.findOne({ shortCode: candidate });
      if (!existing) {
        shortCode = candidate;
        break;
      }
      attempts++;
    }
    if (!shortCode) {
      shortCode = generateShortCode(8);
    }
  }

  // Create link in MongoDB
  const newLink = await Link.create({
    originalUrl,
    shortCode,
    customAlias: customAlias ? customAlias.trim() : null,
    expiresAt: expiresAt ? new Date(expiresAt) : null,
  });

  const fullShortUrl = `${baseUrl}/${shortCode}`;
  const qrCode = await generateQRCode(fullShortUrl);

  const linkData = {
    _id: newLink._id,
    id: newLink._id,
    originalUrl: newLink.originalUrl,
    shortCode: newLink.shortCode,
    customAlias: newLink.customAlias,
    shortUrl: fullShortUrl,
    qrCode,
    clicksCount: newLink.clicksCount,
    expiresAt: newLink.expiresAt,
    createdAt: newLink.createdAt,
  };

  // Cache in Redis for instant subsequent lookups
  await cacheSet(`link:${shortCode}`, linkData, CACHE_TTL_SECONDS);

  return linkData;
};

export const resolveShortLink = async (code) => {
  const cacheKey = `link:${code}`;

  // 1. Check Redis Cache first (Cache-Aside pattern)
  const cached = await cacheGet(cacheKey);
  if (cached) {
    try {
      const parsed = typeof cached === 'string' ? JSON.parse(cached) : cached;
      // Check if expired
      if (parsed.expiresAt && new Date() > new Date(parsed.expiresAt)) {
        await cacheDel(cacheKey);
        return { isExpired: true };
      }
      return { link: parsed, fromCache: true };
    } catch {
      // Fallback if parsing failed
    }
  }

  // 2. Cache Miss -> Query MongoDB
  const link = await Link.findOne({
    $or: [{ shortCode: code }, { customAlias: code }],
  });

  if (!link) {
    return { notFound: true };
  }

  if (link.isExpired()) {
    return { isExpired: true };
  }

  const linkData = {
    _id: link._id,
    id: link._id,
    originalUrl: link.originalUrl,
    shortCode: link.shortCode,
    customAlias: link.customAlias,
    clicksCount: link.clicksCount,
    expiresAt: link.expiresAt,
    createdAt: link.createdAt,
  };

  // 3. Populate Redis Cache for next time
  await cacheSet(cacheKey, linkData, CACHE_TTL_SECONDS);

  return { link: linkData, fromCache: false };
};

export const listAllLinks = async ({ page = 1, limit = 50, search = '', baseUrl }) => {
  const query = {};
  if (search) {
    query.$or = [
      { originalUrl: { $regex: search, $options: 'i' } },
      { shortCode: { $regex: search, $options: 'i' } },
      { customAlias: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;

  const [links, total] = await Promise.all([
    Link.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Link.countDocuments(query),
  ]);

  const formatted = links.map((link) => ({
    id: link._id,
    originalUrl: link.originalUrl,
    shortCode: link.shortCode,
    customAlias: link.customAlias,
    shortUrl: `${baseUrl}/${link.shortCode}`,
    clicksCount: link.clicksCount,
    isActive: link.isActive,
    expiresAt: link.expiresAt,
    createdAt: link.createdAt,
  }));

  return {
    links: formatted,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

export const deleteLinkByCode = async (code) => {
  const link = await Link.findOneAndDelete({
    $or: [{ shortCode: code }, { customAlias: code }],
  });

  if (!link) {
    return false;
  }

  // Purge from Redis cache
  await cacheDel(`link:${code}`);
  if (link.shortCode !== code) {
    await cacheDel(`link:${link.shortCode}`);
  }

  // Clean up analytics records
  await Analytics.deleteMany({ shortCode: link.shortCode });

  return true;
};
