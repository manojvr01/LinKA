import React from 'react';
import { Link2, Activity, Zap, Database } from 'lucide-react';

export const Navbar = ({ healthStatus }) => {
  const isHealthy = healthStatus?.status === 'success';
  const redisType = healthStatus?.diagnostics?.caching?.type || 'In-Memory Cache';
  const isRedisCluster = healthStatus?.diagnostics?.caching?.connected;

  return (
    <header className="border-b border-slate-800/70 bg-[#060913]/75 backdrop-blur-xl sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-breaker-bay-500 via-sky-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-breaker-bay-500/20 ring-1 ring-white/20">
            <Link2 className="w-5 h-5 text-white transform -rotate-45" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight text-white">LinKa</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-golden-grass-500/10 text-golden-grass-300 border border-golden-grass-500/25">
                v1.0 Pro
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">Short links. Smarter insights.</p>
          </div>
        </div>

        {/* Diagnostics & Live Status */}
        <div className="flex items-center gap-3">
          {/* Redis Badge */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs">
            <Zap className={`w-3.5 h-3.5 ${isRedisCluster ? 'text-golden-grass-400' : 'text-breaker-bay-400'}`} />
            <span className="text-slate-400">Cache:</span>
            <span className="font-medium text-slate-200">{redisType}</span>
          </div>

          {/* MongoDB / API Health Badge */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isHealthy ? 'bg-emerald-400' : 'bg-amber-400'} opacity-75`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isHealthy ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
            </span>
            <span className="text-slate-300 font-medium hidden sm:inline">
              {isHealthy ? 'Engine Online' : 'Connecting...'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
