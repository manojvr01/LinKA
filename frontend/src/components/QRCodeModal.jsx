import React from 'react';
import { X, Download, ExternalLink } from 'lucide-react';

export const QRCodeModal = ({ link, onClose }) => {
  if (!link || !link.qrCode) return null;

  const downloadQR = () => {
    const a = document.createElement('a');
    a.href = link.qrCode;
    a.download = `LinKa-qr-${link.shortCode}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 text-center text-slate-100">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-base font-bold text-white mb-1">Scan QR Code</h3>
        <p className="text-xs text-slate-400 mb-6 font-mono">
          /{link.shortCode}
        </p>

        {/* QR Code Container */}
        <div className="p-4 bg-white rounded-2xl inline-block shadow-xl mb-6 ring-4 ring-brand-500/20">
          <img
            src={link.qrCode}
            alt={`QR code for ${link.shortUrl}`}
            className="w-48 h-48 mx-auto"
          />
        </div>

        <p className="text-xs text-slate-400 mb-6 truncate px-4">
          Directs to: <span className="text-slate-200">{link.originalUrl}</span>
        </p>

        <div className="flex items-center gap-2">
          <button
            onClick={downloadQR}
            className="flex-1 py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs shadow-lg shadow-brand-500/20 flex items-center justify-center gap-2 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Download PNG</span>
          </button>
          <a
            href={link.shortUrl}
            target="_blank"
            rel="noreferrer"
            className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open</span>
          </a>
        </div>
      </div>
    </div>
  );
};
