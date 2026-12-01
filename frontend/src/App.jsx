import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar.jsx';
import { StatsCards } from './components/StatsCards.jsx';
import { ShortenForm } from './components/ShortenForm.jsx';
import { LinksTable } from './components/LinksTable.jsx';
import { AnalyticsModal } from './components/AnalyticsModal.jsx';
import { QRCodeModal } from './components/QRCodeModal.jsx';
import { api } from './services/api.js';

export default function App() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [healthStatus, setHealthStatus] = useState(null);
  const [analyticsCode, setAnalyticsCode] = useState(null);
  const [qrModalLink, setQrModalLink] = useState(null);

  // Fetch health check
  const checkServer = useCallback(async () => {
    try {
      const data = await api.checkHealth();
      setHealthStatus(data);
    } catch {
      setHealthStatus({ status: 'offline' });
    }
  }, []);

  // Fetch links list
  const loadLinks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getLinks();
      setLinks(res.data || []);
    } catch (err) {
      console.error('Failed to load links:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkServer();
    loadLinks();
    const interval = setInterval(checkServer, 30000);
    return () => clearInterval(interval);
  }, [checkServer, loadLinks]);

  // Create link handler
  const handleLinkCreated = async (payload) => {
    const res = await api.createLink(payload);
    await loadLinks();
    return res;
  };

  // Delete link handler
  const handleDeleteLink = async (code) => {
    try {
      await api.deleteLink(code);
      setLinks((prev) => prev.filter((l) => l.shortCode !== code && l.customAlias !== code));
    } catch (err) {
      alert(err.message || 'Failed to delete link');
    }
  };

  const totalClicks = links.reduce((acc, curr) => acc + (curr.clicksCount || 0), 0);

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 flex flex-col font-sans selection:bg-breaker-bay-500 selection:text-white relative">
      {/* Multi-color atmospheric mesh background + architectural grid */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute inset-0 bg-grid-pattern" />
        <div className="absolute -top-48 -left-32 w-[34rem] h-[34rem] bg-breaker-bay-500/20 rounded-full blur-[120px]" />
        <div className="absolute -top-24 right-[-6rem] w-[30rem] h-[30rem] bg-sky-500/15 rounded-full blur-[120px]" />
        <div className="absolute top-[38%] left-1/2 -translate-x-1/2 w-[38rem] h-[22rem] bg-indigo-500/10 rounded-full blur-[130px]" />
        <div className="absolute -bottom-24 right-1/4 w-[24rem] h-[24rem] bg-golden-grass-500/10 rounded-full blur-[130px]" />
        <div className="absolute -bottom-32 left-1/4 w-[26rem] h-[26rem] bg-emerald-500/10 rounded-full blur-[120px]" />
      </div>

      {/* Navigation */}
      <Navbar healthStatus={healthStatus} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative z-10">
        {/* Hero title */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gradient-to-r from-breaker-bay-500/15 via-golden-grass-500/10 to-sky-500/15 border border-breaker-bay-400/25 text-xs font-medium text-breaker-bay-200 mb-4 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-breaker-bay-300 to-golden-grass-400" />
            High-Throughput Redis Cache-Aside & Rate Limiting
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight sm:leading-none mb-3">
            Short Links. <br />
            <span className="bg-gradient-to-r from-breaker-bay-200 via-sky-300 to-golden-grass-300 bg-clip-text text-transparent">
              Smarter Real-time Insights.
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400">
            Generate high-speed short URLs with custom aliases, instant QR codes, and click telemetry powered by MERN & Redis.
          </p>
        </div>

        {/* Global Stats */}
        <StatsCards
          totalLinks={links.length}
          totalClicks={totalClicks}
          redisStatus={healthStatus?.diagnostics?.caching}
        />

        {/* Shorten Form */}
        <ShortenForm
          onLinkCreated={handleLinkCreated}
          onShowQr={(link) => setQrModalLink(link)}
        />

        {/* Links Table */}
        <LinksTable
          links={links}
          loading={loading}
          onDelete={handleDeleteLink}
          onShowAnalytics={(code) => setAnalyticsCode(code)}
          onShowQr={(link) => setQrModalLink(link)}
        />
      </main>

      {/* Modals */}
      {analyticsCode && (
        <AnalyticsModal
          shortCode={analyticsCode}
          onClose={() => setAnalyticsCode(null)}
        />
      )}

      {qrModalLink && (
        <QRCodeModal
          link={qrModalLink}
          onClose={() => setQrModalLink(null)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-400 relative z-10">
        <p>LinKa — Enterprise URL Shortener & Analytics Platform</p>
      </footer>
    </div>
  );
}
