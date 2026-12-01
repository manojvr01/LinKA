import React, { useState } from 'react';
import {
  Link2,
  Sparkles,
  SlidersHorizontal,
  Clock,
  ArrowRight,
  Copy,
  Check,
  QrCode,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';

export const ShortenForm = ({ onLinkCreated, onShowQr }) => {
  const [url, setUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [expiresIn, setExpiresIn] = useState('never');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [createdLink, setCreatedLink] = useState(null);
  const [copied, setCopied] = useState(false);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setUrl(text);
    } catch {
      // Clipboard permission denied or unsupported
    }
  };

  const calculateExpiresAt = (preset) => {
    if (preset === 'never') return null;
    const now = new Date();
    if (preset === '1h') now.setHours(now.getHours() + 1);
    if (preset === '24h') now.setDate(now.getDate() + 1);
    if (preset === '7d') now.setDate(now.getDate() + 7);
    if (preset === '30d') now.setDate(now.getDate() + 30);
    return now.toISOString();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    setError(null);
    setLoading(true);

    try {
      const expiresAt = calculateExpiresAt(expiresIn);
      const res = await onLinkCreated({
        originalUrl: url.trim(),
        customAlias: customAlias.trim() || undefined,
        expiresAt,
      });

      setCreatedLink(res.data);
      setUrl('');
      setCustomAlias('');
    } catch (err) {
      setError(err.message || 'Failed to shorten URL');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!createdLink) return;
    navigator.clipboard.writeText(createdLink.shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setCreatedLink(null);
    setError(null);
  };

  return (
    <div className="w-full mb-10">
      <div className="relative p-[1.5px] rounded-3xl bg-gradient-to-r from-breaker-bay-500/40 via-golden-grass-400/25 to-sky-500/35 shadow-2xl shadow-breaker-bay-950/60">
        <div className="bg-slate-900/90 backdrop-blur-2xl p-6 sm:p-8 rounded-[22.5px]">
          {!createdLink ? (
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-slate-200 mb-2">
                  Shorten a long URL
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-4 text-slate-400">
                    <Link2 className="w-5 h-5 text-brand-400" />
                  </div>
                  <input
                    type="url"
                    required
                    placeholder="https://example.com/very/long/destination/url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full pl-12 pr-28 py-3.5 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all text-sm sm:text-base font-normal"
                  />
                  {!url && (
                    <button
                      type="button"
                      onClick={handlePaste}
                      className="absolute right-3 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-medium transition-all"
                    >
                      Paste
                    </button>
                  )}
                </div>
              </div>

              {/* Advanced Options Toggle */}
              <div className="mb-4">
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-brand-400 transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  {showAdvanced ? 'Hide advanced options' : 'Customize alias & link expiration'}
                </button>

                {showAdvanced && (
                  <div className="mt-3 p-4 rounded-2xl bg-slate-950/50 border border-slate-800/60 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in duration-200">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Custom Alias (Optional)
                      </label>
                      <div className="flex rounded-xl overflow-hidden border border-slate-800 focus-within:border-brand-500">
                        <span className="bg-slate-800/60 text-slate-400 px-3 py-2 text-xs flex items-center font-mono">
                          linka.ly/
                        </span>
                        <input
                          type="text"
                          placeholder="my-cool-link"
                          value={customAlias}
                          onChange={(e) => setCustomAlias(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-950 text-slate-100 text-xs focus:outline-none font-mono"
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">3-30 letters, numbers, or dashes</p>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Expiration
                      </label>
                      <div className="relative">
                        <select
                          value={expiresIn}
                          onChange={(e) => setExpiresIn(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-brand-500 appearance-none"
                        >
                          <option value="never">Never expires</option>
                          <option value="1h">1 Hour</option>
                          <option value="24h">24 Hours</option>
                          <option value="7d">7 Days</option>
                          <option value="30d">30 Days</option>
                        </select>
                        <Clock className="w-3.5 h-3.5 text-slate-500 absolute right-3 top-3 pointer-events-none" />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">Automatically deactivates after this time</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || !url.trim()}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-breaker-bay-600 via-teal-500 to-sky-600 hover:from-breaker-bay-500 hover:via-teal-400 hover:to-sky-500 text-white font-semibold text-sm shadow-lg shadow-breaker-bay-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    <span>Optimizing & Shortening...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-golden-grass-200" />
                    <span>Create LinKa Short URL</span>
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Success State */
            <div className="animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                    <Check className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">Your link is ready!</h3>
                    <p className="text-xs text-slate-400">Cached in Redis for ultra-fast redirection.</p>
                  </div>
                </div>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-medium transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Shorten another
                </button>
              </div>

              {/* Generated Link Card */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-brand-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
                <div className="truncate w-full sm:w-auto">
                  <span className="text-[11px] font-semibold uppercase text-brand-400 block mb-0.5">
                    Shortened URL
                  </span>
                  <a
                    href={createdLink.shortUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-lg font-bold text-white hover:text-brand-300 transition-colors font-mono tracking-tight underline decoration-brand-500/40"
                  >
                    {createdLink.shortUrl}
                  </a>
                  <p className="text-xs text-slate-400 truncate max-w-md mt-1">
                    ↳ {createdLink.originalUrl}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    onClick={handleCopy}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      copied
                        ? 'bg-emerald-500 text-white'
                        : 'bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                    }`}
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                  </button>

                  {createdLink.qrCode && (
                    <button
                      onClick={() => onShowQr(createdLink)}
                      className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
                      title="View QR Code"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                  )}

                  <a
                    href={createdLink.shortUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
                    title="Test Redirect"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
