import React from 'react';
import { Link, MousePointerClick, Zap, ShieldCheck } from 'lucide-react';

export const StatsCards = ({ totalLinks, totalClicks, redisStatus }) => {
  const avgClicks = totalLinks > 0 ? (totalClicks / totalLinks).toFixed(1) : '0';

  const stats = [
    {
      label: 'Total Short Links',
      value: totalLinks.toLocaleString(),
      change: 'Active in database',
      icon: Link,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10',
      border: 'border-indigo-500/20',
    },
    {
      label: 'Total Redirect Clicks',
      value: totalClicks.toLocaleString(),
      change: 'Real-time telemetry',
      icon: MousePointerClick,
      color: 'text-brand-400',
      bg: 'bg-brand-500/10',
      border: 'border-brand-500/20',
    },
    {
      label: 'Avg Clicks / Link',
      value: avgClicks,
      change: 'Engagement score',
      icon: Zap,
      color: 'text-golden-grass-400',
      bg: 'bg-golden-grass-500/10',
      border: 'border-golden-grass-500/20',
    },
    {
      label: 'Rate Limiter & Shield',
      value: 'Active',
      change: 'DDoS & abuse defense',
      icon: ShieldCheck,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <div
            key={i}
            className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-sm relative overflow-hidden group hover:border-slate-700 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-400">{stat.label}</span>
              <div className={`p-2 rounded-xl ${stat.bg} ${stat.border} border`}>
                <Icon className={`w-4 h-4 ${stat.color}`} />
              </div>
            </div>
            <div className="text-2xl font-bold text-white tracking-tight">{stat.value}</div>
            <div className="text-[11px] text-slate-400 mt-1">{stat.change}</div>
          </div>
        );
      })}
    </div>
  );
};
