// Admin dashboard overview with Plum Console StatTiles and TodoTiles; props: none.
import React from 'react';
import { TrendingUp, Banknote, Package, AlertTriangle } from 'lucide-react';
import api from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { PageHeader, Spinner, Alert, StatTile, TodoTile } from './ui/kit';

const rupee = (s) =>
  `₹${Number(s || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function AdminDashboard() {
  usePageTitle('Admin dashboard');
  const { data, loading, error } = useFetch(
    async () => (await api.get('/admin/dashboard/stats')).data.stats,
    'dash'
  );
  if (loading && !data) return <Spinner />;
  const s = data;

  const revenue = [
    {
      label: 'Net revenue',
      value: rupee(s?.netRevenueRupees),
      sub: `Gross ${rupee(s?.grossRevenueRupees)} · Refunded ${rupee(s?.refundedRevenueRupees)}`,
      Icon: TrendingUp,
    },
    {
      label: 'Today (net)',
      value: rupee(s?.todayNetRevenueRupees),
      sub: `Gross ${rupee(s?.todayGrossRevenueRupees)} · Refunded ${rupee(s?.todayRefundedRupees)}`,
      Icon: Banknote,
    },
  ];
  const todo = [
    { label: 'Orders to process', value: s?.pendingOrders, to: '/admin/orders', Icon: Package },
    { label: 'Refunds to review', value: s?.pendingRefunds, to: '/admin/refunds', Icon: Banknote },
    {
      label: 'Low-stock products',
      value: s?.lowStockAlerts,
      to: '/admin/inventory',
      Icon: AlertTriangle,
    },
  ];

  return (
    <>
      <PageHeader title="Studio" accent="overview">
        Everything that needs your attention today.
      </PageHeader>
      {error && <Alert className="mb-5">{error}</Alert>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {revenue.map((r) => (
          <StatTile key={r.label} label={r.label} value={r.value} sub={r.sub} icon={r.Icon} />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {todo.map((t) => (
          <TodoTile key={t.label} label={t.label} value={t.value} to={t.to} icon={t.Icon} />
        ))}
      </div>
    </>
  );
}
