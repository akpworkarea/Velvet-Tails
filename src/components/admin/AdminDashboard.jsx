import React from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Banknote, Package, AlertTriangle, ArrowRight } from 'lucide-react';
import api from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { PageHeader, Card, Spinner, Alert } from './ui/kit';

const rupee = (s) => `₹${Number(s || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function AdminDashboard() {
  usePageTitle('Admin dashboard');
  const { data, loading, error } = useFetch(async () => (await api.get('/admin/dashboard/stats')).data.stats, 'dash');
  if (loading && !data) return <Spinner />;
  const s = data;

  const revenue = [
    { label: 'Net revenue', value: rupee(s?.netRevenueRupees), sub: `Gross ${rupee(s?.grossRevenueRupees)} · Refunded ${rupee(s?.refundedRevenueRupees)}`, Icon: TrendingUp },
    { label: 'Today (net)', value: rupee(s?.todayNetRevenueRupees), sub: `Gross ${rupee(s?.todayGrossRevenueRupees)} · Refunded ${rupee(s?.todayRefundedRupees)}`, Icon: Banknote },
  ];
  const todo = [
    { label: 'Orders to process', value: s?.pendingOrders, to: '/admin/orders', Icon: Package },
    { label: 'Refunds to review', value: s?.pendingRefunds, to: '/admin/refunds', Icon: Banknote },
    { label: 'Low-stock products', value: s?.lowStockAlerts, to: '/admin/inventory', Icon: AlertTriangle },
  ];

  return (
    <>
      <PageHeader title="Studio" accent="overview">Everything that needs your attention today.</PageHeader>
      {error && <Alert>{error}</Alert>}
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        {revenue.map((r) => (
          <Card key={r.label} className="p-6 flex items-start gap-4">
            <span className="w-11 h-11 rounded-xl bg-velvet-lavender text-velvet-purple flex items-center justify-center shrink-0"><r.Icon className="w-5 h-5" /></span>
            <div><p className="text-xs text-velvet-muted">{r.label}</p><p className="font-display font-bold text-3xl text-velvet-ink">{r.value}</p><p className="text-[11px] text-velvet-muted mt-1">{r.sub}</p></div>
          </Card>
        ))}
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {todo.map((t) => (
          <Link key={t.label} to={t.to} className="group">
            <Card className="p-5 hover:shadow-pop transition-shadow h-full">
              <div className="flex items-center justify-between"><t.Icon className={`w-5 h-5 ${t.value > 0 ? 'text-velvet-golden-dark' : 'text-velvet-muted'}`} /><ArrowRight className="w-4 h-4 text-velvet-muted group-hover:text-velvet-purple" /></div>
              <p className="font-display font-bold text-3xl mt-3">{t.value ?? 0}</p><p className="text-xs text-velvet-muted">{t.label}</p>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
