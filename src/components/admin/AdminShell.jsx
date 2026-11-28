// src/components/admin/AdminShell.jsx – branded admin layout with sidebar + live counters (guide §9.1)
import React, { useEffect, useState, useCallback } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { LayoutDashboard, Package, RotateCcw, Banknote, Boxes, Tags, FolderTree, Layers, Image as ImageIcon, Percent, Receipt, Settings, Star, Mail, Bell, Menu, X, Store, ShoppingBag } from 'lucide-react';
import api from '@/services/api';
import Toaster from '@/components/common/Toaster';

const GROUPS = [
  { title: 'Overview', items: [{ to: '/admin', label: 'Dashboard', Icon: LayoutDashboard, end: true }] },
  { title: 'Sales', items: [
    { to: '/admin/orders', label: 'Orders', Icon: Package, badge: 'orders' },
    { to: '/admin/refunds', label: 'Refunds', Icon: Banknote, badge: 'refunds' },
    { to: '/admin/returns', label: 'Returns', Icon: RotateCcw, badge: 'returns' },
    { to: '/admin/discounts', label: 'Discounts', Icon: Percent },
  ] },
  { title: 'Catalog', items: [
    { to: '/admin/products', label: 'Products', Icon: ShoppingBag },
    { to: '/admin/inventory', label: 'Inventory', Icon: Boxes },
    { to: '/admin/catalog', label: 'Animals & categories', Icon: FolderTree },
    { to: '/admin/collections', label: 'Collections', Icon: Layers },
  ] },
  { title: 'Storefront', items: [
    { to: '/admin/banners', label: 'Banners', Icon: ImageIcon },
    { to: '/admin/reviews', label: 'Reviews', Icon: Star, badge: 'reviews' },
    { to: '/admin/contact', label: 'Contact inbox', Icon: Mail, badge: 'contact' },
    { to: '/admin/waitlist', label: 'Waitlist', Icon: Bell },
  ] },
  { title: 'Configuration', items: [
    { to: '/admin/tax', label: 'Tax', Icon: Receipt },
    { to: '/admin/settings', label: 'Store settings', Icon: Settings },
  ] },
];

export default function AdminShell() {
  const user = useSelector((s) => s.auth.user);
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState({});

  const load = useCallback(async () => {
    const calls = {
      orders: api.get('/admin/orders/count', { params: { status: 'confirmed' } }).then((r) => r.data.count),
      refunds: api.get('/admin/refunds/count', { params: { status: 'requested' } }).then((r) => r.data.count),
      returns: api.get('/admin/returns/count', { params: { status: 'requested' } }).then((r) => r.data.count),
      reviews: api.get('/admin/reviews', { params: { status: 'pending', limit: 1 } }).then((r) => r.data.pendingCount),
      contact: api.get('/admin/contact', { params: { limit: 1 } }).then((r) => r.data.newCount),
    };
    const entries = await Promise.all(Object.entries(calls).map(([k, p]) => p.then((v) => [k, v]).catch(() => [k, 0])));
    setCounts(Object.fromEntries(entries));
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const t = setInterval(load, 60_000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [load]);

  const nav = (
    <nav className="space-y-5" aria-label="Admin">
      {GROUPS.map((g) => (
        <div key={g.title}>
          <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-white/50">{g.title}</p>
          <ul className="space-y-0.5">
            {g.items.map((it) => (
              <li key={it.to}>
                <NavLink to={it.to} end={it.end} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${isActive ? 'bg-white/15 text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}>
                  <it.Icon className="w-4 h-4 shrink-0" /><span className="flex-1">{it.label}</span>
                  {it.badge && counts[it.badge] > 0 && <span className="min-w-5 h-5 px-1.5 rounded-full bg-velvet-golden text-velvet-plum text-[10px] font-bold flex items-center justify-center">{counts[it.badge]}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-velvet-cream font-body text-velvet-ink lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="hidden lg:flex flex-col bg-gradient-to-b from-velvet-plum to-velvet-purple-dark text-white p-5 gap-6 sticky top-0 h-screen overflow-y-auto">
        <Link to="/admin" className="flex items-center gap-2 px-2"><span className="font-display font-bold text-lg">The Velvet Tails</span><span className="text-[9px] font-bold uppercase tracking-widest bg-velvet-golden text-velvet-plum px-1.5 py-0.5 rounded">Admin</span></Link>
        {nav}
        <div className="mt-auto pt-4 border-t border-white/15 text-xs space-y-2">
          <p className="px-2 text-white/60 truncate">{user?.email}</p>
          <Link to="/" className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10"><Store className="w-4 h-4" />View storefront</Link>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="lg:hidden sticky top-0 z-40 bg-velvet-plum text-white flex items-center justify-between px-4 h-14">
          <button type="button" aria-label="Open admin menu" onClick={() => setOpen(true)}><Menu className="w-6 h-6" /></button>
          <span className="font-display font-bold">Admin</span>
          <Link to="/" aria-label="Storefront"><Store className="w-5 h-5" /></Link>
        </header>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
            <div className="relative w-72 max-w-[85%] bg-gradient-to-b from-velvet-plum to-velvet-purple-dark text-white p-5 overflow-y-auto">
              <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="absolute top-4 right-4"><X className="w-5 h-5" /></button>
              <p className="font-display font-bold text-lg mb-6">The Velvet Tails</p>
              {nav}
            </div>
          </div>
        )}
        <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-7xl"><Outlet /></main>
      </div>
      <Toaster />
    </div>
  );
}
