import {
  getLinkAnalytics,
  getSystemOverviewStats,
} from '../services/analytics.service.js';

export const handleGetLinkAnalytics = async (req, res, next) => {
  try {
    const { code } = req.params;
    const analytics = await getLinkAnalytics(code);

    if (!analytics) {
      return res.status(404).json({
        status: 'fail',
        message: `No analytics found for link with code '${code}'.`,
      });
    }

    res.status(200).json({
      status: 'success',
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetOverview = async (req, res, next) => {
  try {
    const stats = await getSystemOverviewStats();
    res.status(200).json({
      status: 'success',
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};
