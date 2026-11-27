import React, { useState } from 'react';
import {
  Search,
  Copy,
  Check,
  BarChart2,
  Trash2,
  ExternalLink,
  QrCode,
  Globe,
  Clock,
  AlertCircle,
} from 'lucide-react';

export const LinksTable = ({ links, loading, onDelete, onShowAnalytics, onShowQr }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const filteredLinks = links.filter((link) => {
    const term = searchTerm.toLowerCase();
    return (
      link.shortCode?.toLowerCase().includes(term) ||
      link.customAlias?.toLowerCase().includes(term) ||
      link.originalUrl?.toLowerCase().includes(term)
    );
  });

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (code, id) => {
    if (deletingId === id) {
      await onDelete(code);
      setDeletingId(null);
    } else {
      setDeletingId(id);
      setTimeout(() => setDeletingId(null), 4000);
    }
  };

  const isExpired = (expiresAt) => {
    if (!expiresAt) return false;
    return new Date() > new Date(expiresAt);
  };

  return (
    <div className="w-full">
      {/* Header and Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Your Links</h2>
          <p className="text-xs text-slate-400">
            Manage, analyze, and monitor your shortened links.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search links..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-colors"
          />
        </div>
      </div>

      {/* Table Container */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-400">
            <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs">Fetching your links...</p>
          </div>
        ) : filteredLinks.length === 0 ? (
          <div className="py-16 text-center text-slate-400 px-4">
            <Globe className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-300">No links found</p>
            <p className="text-xs text-slate-500 mt-1">
              {searchTerm ? 'No results matched your search criteria.' : 'Create your first short link above to see it here!'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {filteredLinks.map((link) => {
              const expired = isExpired(link.expiresAt);
              const isCopied = copiedId === link.id;
              const isPendingDelete = deletingId === link.id;

              return (
                <div
                  key={link.id}
                  className="p-4 sm:px-6 hover:bg-slate-800/30 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  {/* Left: URLs */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <a
                        href={link.shortUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-bold text-white hover:text-brand-300 font-mono tracking-tight transition-colors inline-flex items-center gap-1.5"
                      >
                        {link.shortUrl}
                        <ExternalLink className="w-3 h-3 text-slate-500" />
                      </a>

                      {link.customAlias && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-brand-500/10 text-brand-400 border border-brand-500/20">
                          Alias
                        </span>
                      )}

                      {expired ? (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> Expired
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Active
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-400 truncate max-w-lg" title={link.originalUrl}>
                      {link.originalUrl}
                    </p>

                    <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-500">
                      <span>Created: {new Date(link.createdAt).toLocaleDateString()}</span>
                      {link.expiresAt && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Expires: {new Date(link.expiresAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Middle: Clicks badge */}
                  <div className="flex items-center gap-2 self-start md:self-center">
                    <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
                      </span>
                      <span className="text-xs font-bold text-white font-mono">
                        {link.clicksCount || 0}
                      </span>
                      <span className="text-[10px] text-slate-400">clicks</span>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-1.5 self-end md:self-center">
                    {/* Copy */}
                    <button
                      onClick={() => handleCopy(link.id, link.shortUrl)}
                      className={`p-2 rounded-xl text-xs font-medium border transition-all ${
                        isCopied
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-800/80 hover:bg-slate-700 border-slate-700/80 text-slate-300'
                      }`}
                      title="Copy short link"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>

                    {/* QR Code */}
                    <button
                      onClick={() => onShowQr(link)}
                      className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 text-slate-300 text-xs font-medium transition-all"
                      title="Show QR Code"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                    </button>

                    {/* Analytics */}
                    <button
                      onClick={() => onShowAnalytics(link.shortCode)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-600/20 hover:bg-brand-600/30 border border-brand-500/30 text-brand-300 text-xs font-medium transition-all"
                      title="View real-time analytics"
                    >
                      <BarChart2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Analytics</span>
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(link.shortCode, link.id)}
                      className={`p-2 rounded-xl text-xs font-medium border transition-all ${
                        isPendingDelete
                          ? 'bg-rose-500 text-white border-rose-500'
                          : 'bg-slate-800/80 hover:bg-rose-500/20 border-slate-700/80 hover:border-rose-500/30 text-slate-400 hover:text-rose-400'
                      }`}
                      title={isPendingDelete ? 'Click again to confirm delete' : 'Delete link'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
