import { useEffect, useMemo, useState } from 'react';
import usePageTitle from '@/hooks/usePageTitle';
import { orderNo, payTimeLeftMs, mmss } from './orderUtils';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchOrders } from '@/features/ordersSlice.js';
import { formatPrice } from '@/utils/formatters';
import { Package, ArrowRight, Clock } from 'lucide-react';

import OrderStatusBadge from './OrderStatusBadge';

const TABS = [
  { key: 'all', label: 'All', test: () => true },
  { key: 'active', label: 'In progress', test: (o) => ['pending', 'confirmed', 'processing', 'shipped'].includes(o.status) },
  { key: 'delivered', label: 'Delivered', test: (o) => o.status === 'delivered' },
  { key: 'cancelled', label: 'Cancelled', test: (o) => o.status === 'cancelled' },
];

/** "Velvet Luxe Cat Collar + 2 more" */
const itemsLabel = (order) => {
  const items = order.items || [];
  if (!items.length) return '0 items';
  const first = items[0].title || items[0].product?.title || 'Item';
  return items.length === 1 ? first : `${first} + ${items.length - 1} more`;
};

export default function OrderHistory() {
  usePageTitle('My Orders');
  const navigate = useNavigate();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const dispatch = useDispatch();
  const { orders, isLoading, error } = useSelector((state) => state.orders || { orders: [] });
  const [tab, setTab] = useState('all');

  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  const counts = useMemo(
    () => Object.fromEntries(TABS.map((t) => [t.key, orders.filter(t.test).length])),
    [orders]
  );
  const visible = useMemo(() => orders.filter(TABS.find((t) => t.key === tab).test), [orders, tab]);

  if (isLoading) {
    return (
      <div className="py-20 text-center font-body space-y-3">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-velvet-purple mx-auto" />
        <p className="text-xs text-velvet-muted">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="py-6 sm:py-8 font-body text-velvet-ink">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6 sm:space-y-8">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark block mb-1">
            ACCOUNT ATELIER
          </span>
          <h1 className="font-display text-3xl sm:text-4xl text-velvet-ink">
            My <span className="font-accent italic text-velvet-purple">Orders</span>
          </h1>
          <p className="text-xs sm:text-sm text-velvet-muted mt-1">
            View status, tracking, and details for all your past purchases.
          </p>
        </div>

        {error && (
          <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl border border-velvet-line p-8 sm:p-12 text-center space-y-4 shadow-card">
            <span className="mx-auto w-16 h-16 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center">
              <Package className="w-7 h-7" />
            </span>
            <h2 className="font-display text-xl">No Orders Placed Yet</h2>
            <p className="text-xs sm:text-sm text-velvet-muted max-w-sm mx-auto">
              You haven’t ordered any atelier pieces yet. Discover our latest collections today.
            </p>
            <Link
              to="/shop"
              className="inline-block px-7 py-3 rounded-lg bg-velvet-purple hover:bg-velvet-purple-dark text-white text-xs font-semibold uppercase tracking-wider shadow-md"
            >
              Shop Curations
            </Link>
          </div>
        ) : (
          <>
            <div role="tablist" aria-label="Filter orders" className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.key}
                  onClick={() => setTab(t.key)}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                    tab === t.key
                      ? 'bg-velvet-purple text-white shadow-sm'
                      : 'bg-white border border-velvet-line text-velvet-ink hover:border-velvet-purple'
                  }`}
                >
                  {t.label} <span className={tab === t.key ? 'text-white/80' : 'text-velvet-muted'}>({counts[t.key]})</span>
                </button>
              ))}
            </div>

            {visible.length === 0 ? (
              <p className="text-center text-sm text-velvet-muted py-10 bg-white rounded-2xl border border-velvet-line">
                No orders in this view.
              </p>
            ) : (
              <ul className="space-y-4">
                {visible.map((order) => {
                  const dateStr = new Date(order.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });
                  // Same identifier as the order details page
                  const number = orderNo(order);
                  const payLeft = payTimeLeftMs(order, now);

                  return (
                    <li key={order._id}>
                      <Link
                        to={`/account/orders/${order._id}`}
                        className="group bg-white rounded-2xl border border-velvet-line p-5 sm:p-6 shadow-card hover:shadow-pop transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                            <span className="font-display font-semibold text-sm sm:text-base text-velvet-ink">
                              Order #{number}
                            </span>
                            <OrderStatusBadge status={order.status || 'pending'} />
                          </div>
                          <p className="text-xs text-velvet-ink truncate">{itemsLabel(order)}</p>
                          {payLeft > 0 && (
                            <p className="text-[11px] text-amber-800 font-semibold">Awaiting payment · {mmss(payLeft)} left</p>
                          )}
                          <p className="flex items-center gap-1.5 text-xs text-velvet-muted">
                            <Clock className="w-3.5 h-3.5" /> {dateStr}
                            <span aria-hidden="true">•</span>
                            {order.items?.length || 0} {(order.items?.length || 0) === 1 ? 'item' : 'items'}
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-velvet-line">
                          <div>
                            <span className="text-[10px] text-velvet-muted block">Total Amount</span>
                            <span className="font-display font-bold text-base text-velvet-ink">
                              {formatPrice(order.amount || 0)}
                            </span>
                          </div>
                          {payLeft > 0 && (
                            <span
                              role="link"
                              onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate(`/payment/${order._id}`); }}
                              className="px-4 py-2.5 rounded-lg bg-velvet-purple text-white text-xs font-bold uppercase tracking-wider hover:bg-velvet-purple-dark"
                            >
                              Pay now
                            </span>
                          )}
                          <span className="px-4 py-2.5 rounded-lg border border-velvet-line group-hover:border-velvet-purple group-hover:bg-velvet-lavender text-velvet-ink text-xs font-semibold transition-colors flex items-center gap-1">
                            Details
                            <ArrowRight className="w-3.5 h-3.5 text-velvet-purple" />
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
