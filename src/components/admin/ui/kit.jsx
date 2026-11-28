// src/components/admin/ui/kit.jsx – small brand-consistent admin primitives
import React, { useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';

export function PageHeader({ eyebrow = 'Admin', title, accent, actions, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">{eyebrow}</p>
        <h1 className="font-display text-2xl sm:text-3xl text-velvet-ink">{title} {accent && <span className="font-accent italic text-velvet-purple">{accent}</span>}</h1>
        {children && <p className="text-xs text-velvet-muted mt-1">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export const Card = ({ className = '', children }) => <div className={`bg-white border border-velvet-line rounded-2xl shadow-card ${className}`}>{children}</div>;

export function Btn({ variant = 'primary', busy, className = '', children, ...rest }) {
  const v = {
    primary: 'bg-velvet-purple hover:bg-velvet-purple-dark text-white shadow-sm',
    outline: 'border border-velvet-purple text-velvet-purple hover:bg-velvet-lavender',
    ghost: 'text-velvet-muted hover:text-velvet-ink hover:bg-velvet-lavender',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
    dangerOutline: 'border border-red-300 text-red-600 hover:bg-red-50',
  }[variant];
  return (
    <button type="button" {...rest} disabled={busy || rest.disabled} className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${v} ${className}`}>
      {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}{children}
    </button>
  );
}

export function Field({ label, hint, error, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-xs font-semibold text-velvet-ink mb-1.5">{label}</span>
      {children}
      {hint && !error && <span className="block text-[11px] text-velvet-muted mt-1">{hint}</span>}
      {error && <span role="alert" className="block text-[11px] text-red-600 mt-1">{error}</span>}
    </label>
  );
}

export const Toggle = ({ checked, onChange, label }) => (
  <label className="inline-flex items-center gap-2.5 text-xs text-velvet-ink cursor-pointer select-none">
    <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} className="w-4 h-4 accent-velvet-purple" /> {label}
  </label>
);

export const Alert = ({ tone = 'error', children, onClose }) => (
  <div role={tone === 'error' ? 'alert' : 'status'} className={`flex items-start justify-between gap-3 p-3.5 rounded-xl text-xs border ${tone === 'error' ? 'bg-red-50 border-red-200 text-red-700' : tone === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
    <span className="whitespace-pre-line">{children}</span>
    {onClose && <button type="button" aria-label="Dismiss" onClick={onClose}><X className="w-4 h-4" /></button>}
  </div>
);

export const Spinner = () => <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-velvet-purple" /></div>;

export const StatusPill = ({ tone = 'neutral', children }) => {
  const c = { neutral: 'bg-velvet-lavender text-velvet-purple', good: 'bg-emerald-50 text-emerald-700 border-emerald-200', warn: 'bg-amber-50 text-amber-800 border-amber-200', bad: 'bg-red-50 text-red-700 border-red-200' }[tone];
  return <span className={`inline-block px-2.5 py-0.5 rounded-full border border-transparent text-[10px] font-bold uppercase tracking-wider ${c}`}>{children}</span>;
};

export function Modal({ open, onClose, title, children, wide = false }) {
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-velvet-plum/50 backdrop-blur-xs" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`bg-white rounded-3xl shadow-pop w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-velvet-line sticky top-0 bg-white rounded-t-3xl z-10">
          <h2 className="font-display font-bold text-lg">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1 text-velvet-muted hover:text-velvet-ink"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export const Pager = ({ page, totalPages, onPage }) =>
  totalPages > 1 ? (
    <div className="flex items-center justify-between pt-4 text-xs text-velvet-muted">
      <span>Page {page} of {totalPages}</span>
      <div className="flex gap-2"><Btn variant="outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>Prev</Btn><Btn variant="outline" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>Next</Btn></div>
    </div>
  ) : null;
