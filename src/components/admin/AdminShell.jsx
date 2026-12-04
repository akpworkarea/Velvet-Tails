// Admin console layout managing live badge polling and composing AdminSidebar, AdminTopBar, AdminDrawer, and Toaster.
import React, { useEffect, useState, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '@/services/api';
import Toaster from '@/components/common/Toaster';
import ADMIN_NAV_GROUPS from './shell/adminNav';
import AdminSidebar from './shell/AdminSidebar';
import AdminTopBar from './shell/AdminTopBar';
import AdminDrawer from './shell/AdminDrawer';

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
    const entries = await Promise.all(
      Object.entries(calls).map(([k, p]) => p.then((v) => [k, v]).catch(() => [k, 0]))
    );
    setCounts(Object.fromEntries(entries));
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const t = setInterval(load, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [load]);

  return (
    <div className="min-h-screen bg-velvet-page font-body text-velvet-ink lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="hidden lg:flex flex-col bg-gradient-to-b from-velvet-plum to-velvet-purple-dark text-velvet-lavender sticky top-0 h-screen overflow-y-auto">
        <AdminSidebar groups={ADMIN_NAV_GROUPS} counts={counts} userEmail={user?.email} />
      </aside>

      <div className="min-w-0">
        <AdminTopBar onOpenMenu={() => setOpen(true)} />
        <AdminDrawer
          open={open}
          onClose={() => setOpen(false)}
          groups={ADMIN_NAV_GROUPS}
          counts={counts}
          userEmail={user?.email}
        />
        <main className="px-4 md:px-6 lg:px-8 xl:px-10 py-4 md:py-6 lg:py-8 max-w-[1280px] mx-auto">
          <Outlet />
        </main>
      </div>

      <Toaster variant="console" />
    </div>
  );
}
