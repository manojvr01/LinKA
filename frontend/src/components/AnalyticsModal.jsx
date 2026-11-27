import React, { useEffect, useState } from 'react';
import {
  X,
  MousePointerClick,
  Users,
  Smartphone,
  Globe,
  Compass,
  Laptop,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { api } from '../services/api.js';

export const AnalyticsModal = ({ shortCode, onClose }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.getAnalytics(shortCode);
        setData(res.data);
      } catch (err) {
        setError(err.message || 'Failed to fetch analytics');
      } finally {
        setLoading(false);
      }
    };

    if (shortCode) {
      fetchAnalytics();
    }
  }, [shortCode]);

  if (!shortCode) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 my-8 text-slate-100 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-6 top-6 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {loading ? (
          <div className="py-24 text-center">
            <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-slate-400">Loading click telemetry for /{shortCode}...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center text-rose-400">
            <p className="font-semibold mb-2">Error loading analytics</p>
            <p className="text-xs text-slate-400">{error}</p>
          </div>
        ) : data ? (
          <div>
            {/* Header info */}
            <div className="mb-6 pb-6 border-b border-slate-800">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-400 block mb-1">
                Link Telemetry & Analytics
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-mono tracking-tight flex items-center gap-2">
                /{data.link.shortCode}
              </h2>
              <a
                href={data.link.originalUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-slate-400 hover:text-slate-300 truncate max-w-2xl mt-1.5 flex items-center gap-1.5"
              >
                <span>Destination: {data.link.originalUrl}</span>
                <ExternalLink className="w-3 h-3 text-slate-500 shrink-0" />
              </a>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
                  <MousePointerClick className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-medium text-slate-400 block">Total Clicks</span>
                  <span className="text-2xl font-extrabold text-white font-mono">
                    {data.metrics.totalClicks.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-medium text-slate-400 block">Unique Visitors (IPs)</span>
                  <span className="text-2xl font-extrabold text-white font-mono">
                    {data.metrics.uniqueVisitors.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Distributions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Devices */}
              <div className="p-5 rounded-2xl bg-slate-950/50 border border-slate-800">
                <div className="flex items-center gap-2 mb-4">
                  <Smartphone className="w-4 h-4 text-brand-400" />
                  <h3 className="text-sm font-semibold text-white">Device Breakdown</h3>
                </div>
                {data.devices.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No click data yet</p>
                ) : (
                  <div className="space-y-3">
                    {data.devices.map((item, idx) => {
                      const total = data.metrics.totalClicks || 1;
                      const pct = Math.round((item.count / total) * 100);
                      return (
                        <div key={idx}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-300 font-medium">{item.name}</span>
                            <span className="text-slate-400 font-mono">
                              {item.count} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-brand-500 to-indigo-500 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Browsers */}
              <div className="p-5 rounded-2xl bg-slate-950/50 border border-slate-800">
                <div className="flex items-center gap-2 mb-4">
                  <Globe className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-sm font-semibold text-white">Browser Distribution</h3>
                </div>
                {data.browsers.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No click data yet</p>
                ) : (
                  <div className="space-y-3">
                    {data.browsers.slice(0, 4).map((item, idx) => {
                      const total = data.metrics.totalClicks || 1;
                      const pct = Math.round((item.count / total) * 100);
                      return (
                        <div key={idx}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-300 font-medium">{item.name}</span>
                            <span className="text-slate-400 font-mono">
                              {item.count} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Operating Systems */}
              <div className="p-5 rounded-2xl bg-slate-950/50 border border-slate-800">
                <div className="flex items-center gap-2 mb-4">
                  <Laptop className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-semibold text-white">Operating Systems</h3>
                </div>
                {data.os.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No click data yet</p>
                ) : (
                  <div className="space-y-3">
                    {data.os.slice(0, 4).map((item, idx) => {
                      const total = data.metrics.totalClicks || 1;
                      const pct = Math.round((item.count / total) * 100);
                      return (
                        <div key={idx}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-300 font-medium">{item.name}</span>
                            <span className="text-slate-400 font-mono">
                              {item.count} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-amber-500 to-brand-500 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Referrers */}
              <div className="p-5 rounded-2xl bg-slate-950/50 border border-slate-800">
                <div className="flex items-center gap-2 mb-4">
                  <Compass className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-semibold text-white">Top Referrers</h3>
                </div>
                {data.referrers.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No click data yet</p>
                ) : (
                  <div className="space-y-3">
                    {data.referrers.slice(0, 4).map((item, idx) => {
                      const total = data.metrics.totalClicks || 1;
                      const pct = Math.round((item.count / total) * 100);
                      return (
                        <div key={idx}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-300 font-medium truncate max-w-[180px]">
                              {item.name}
                            </span>
                            <span className="text-slate-400 font-mono">
                              {item.count} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Recent Click Logs Table */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-slate-400" />
                <h3 className="text-sm font-semibold text-white">Live Click Stream (Recent 15)</h3>
              </div>
              <div className="rounded-xl border border-slate-800 overflow-hidden bg-slate-950/40">
                {data.recentClicks.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">No clicks recorded yet.</p>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 border-b border-slate-800 text-slate-400">
                      <tr>
                        <th className="py-2.5 px-4 font-medium">Timestamp</th>
                        <th className="py-2.5 px-4 font-medium">Device & OS</th>
                        <th className="py-2.5 px-4 font-medium">Browser</th>
                        <th className="py-2.5 px-4 font-medium">Referrer</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {data.recentClicks.map((click, i) => (
                        <tr key={i} className="hover:bg-slate-800/20">
                          <td className="py-2 px-4 font-mono text-[11px] text-slate-400">
                            {new Date(click.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                          </td>
                          <td className="py-2 px-4">
                            {click.device} • {click.os}
                          </td>
                          <td className="py-2 px-4">{click.browser}</td>
                          <td className="py-2 px-4 text-slate-400 truncate max-w-[150px]">
                            {click.referrer}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
