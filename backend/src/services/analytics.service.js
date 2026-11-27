import { UAParser } from 'ua-parser-js';
import Analytics from '../models/Analytics.js';
import Link from '../models/Link.js';
import { cacheDel } from '../config/redis.js';

export const recordClickEvent = async ({ link, req }) => {
  try {
    const rawUa = req.headers['user-agent'] || '';
    const parser = new UAParser(rawUa);
    const uaResult = parser.getResult();

    const browser = uaResult.browser.name
      ? `${uaResult.browser.name} ${uaResult.browser.major || ''}`.trim()
      : 'Unknown Browser';

    const os = uaResult.os.name
      ? `${uaResult.os.name} ${uaResult.os.version || ''}`.trim()
      : 'Unknown OS';

    let device = 'Desktop';
    if (uaResult.device.type) {
      device = uaResult.device.type.charAt(0).toUpperCase() + uaResult.device.type.slice(1);
    } else if (/mobile/i.test(rawUa)) {
      device = 'Mobile';
    } else if (/tablet/i.test(rawUa)) {
      device = 'Tablet';
    }

    const rawReferrer = req.headers['referer'] || req.headers['referrer'] || '';
    let referrer = 'Direct / None';
    if (rawReferrer) {
      try {
        const refUrl = new URL(rawReferrer);
        referrer = refUrl.hostname.replace(/^www\./, '');
      } catch {
        referrer = 'External Link';
      }
    }

    const ip =
      req.headers['x-forwarded-for']?.split(',')[0].trim() ||
      req.socket.remoteAddress ||
      '127.0.0.1';

    const linkIdentifier = link._id || link.id;

    // 1. Create analytics record in MongoDB
    await Analytics.create({
      linkId: linkIdentifier,
      shortCode: link.shortCode,
      ip,
      userAgent: rawUa.slice(0, 300),
      browser,
      os,
      device,
      referrer,
      country: req.headers['cf-ipcountry'] || 'Global',
      timestamp: new Date(),
    });

    // 2. Atomically increment click count on the link
    await Link.findByIdAndUpdate(linkIdentifier, { $inc: { clicksCount: 1 } });

    // 3. Invalidate Redis cache so updated click count shows up
    await cacheDel(`link:${link.shortCode}`);
  } catch (err) {
    // Non-blocking: never let analytics failure disrupt the user's redirect!
    console.error(`⚠️ Failed to record analytics for link ${link.shortCode}:`, err.message);
  }
};

export const getLinkAnalytics = async (shortCode) => {
  const link = await Link.findOne({ shortCode }).lean();
  if (!link) {
    return null;
  }

  const [totalClicks, logs] = await Promise.all([
    Analytics.countDocuments({ shortCode }),
    Analytics.find({ shortCode }).sort({ timestamp: -1 }).limit(100).lean(),
  ]);

  // Aggregate Unique IP count
  const uniqueVisitors = new Set(logs.map((l) => l.ip)).size;

  // Breakdown aggregations
  const browsersMap = {};
  const osMap = {};
  const devicesMap = {};
  const referrersMap = {};
  const clicksByDayMap = {};

  logs.forEach((log) => {
    // Browsers
    browsersMap[log.browser] = (browsersMap[log.browser] || 0) + 1;

    // OS
    osMap[log.os] = (osMap[log.os] || 0) + 1;

    // Devices
    devicesMap[log.device] = (devicesMap[log.device] || 0) + 1;

    // Referrers
    referrersMap[log.referrer] = (referrersMap[log.referrer] || 0) + 1;

    // Clicks by Date (YYYY-MM-DD)
    const dateStr = new Date(log.timestamp).toISOString().split('T')[0];
    clicksByDayMap[dateStr] = (clicksByDayMap[dateStr] || 0) + 1;
  });

  const formatDistribution = (map) =>
    Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

  const clicksTimeline = Object.entries(clicksByDayMap)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    link: {
      id: link._id,
      originalUrl: link.originalUrl,
      shortCode: link.shortCode,
      customAlias: link.customAlias,
      title: link.title,
      totalClicks: link.clicksCount || totalClicks,
      createdAt: link.createdAt,
      expiresAt: link.expiresAt,
    },
    metrics: {
      totalClicks: link.clicksCount || totalClicks,
      uniqueVisitors,
    },
    timeline: clicksTimeline,
    browsers: formatDistribution(browsersMap),
    os: formatDistribution(osMap),
    devices: formatDistribution(devicesMap),
    referrers: formatDistribution(referrersMap),
    recentClicks: logs.slice(0, 15).map((l) => ({
      id: l._id,
      timestamp: l.timestamp,
      browser: l.browser,
      os: l.os,
      device: l.device,
      referrer: l.referrer,
      country: l.country,
    })),
  };
};

export const getSystemOverviewStats = async () => {
  const [totalLinks, totalClicksAggregate, recentLinks] = await Promise.all([
    Link.countDocuments(),
    Link.aggregate([{ $group: { _id: null, total: { $sum: '$clicksCount' } } }]),
    Link.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  const totalClicks = totalClicksAggregate[0]?.total || 0;

  return {
    totalLinks,
    totalClicks,
    recentLinks,
  };
};
