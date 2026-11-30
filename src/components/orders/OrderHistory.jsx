// Signed-in orders list (/account/orders) with status tabs, live 1s countdown, and Tag Shop OrderCard items.
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Package } from 'lucide-react';
import usePageTitle from '@/hooks/usePageTitle';
import { fetchOrders } from '@/features/ordersSlice.js';
import Chip from '@/components/store/ui/Chip';
import Button from '@/components/store/ui/Button';
import EmptyCard from '@/components/store/ui/EmptyCard';
import InlineAlert from '@/components/store/ui/InlineAlert';
import { recipes } from '@/theme/recipes';
import OrderCard from './OrderCard';
import { payTimeLeftMs } from './orderUtils';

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
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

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
      <div className="py-16 text-center font-body space-y-3" role="status">
        <div className="w-[34px] h-[34px] rounded-full border-3 border-velvet-lavender-deep border-t-velvet-purple animate-spin motion-reduce:animate-none mx-auto" />
        <p className="text-sm font-semibold text-velvet-muted">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="font-body text-velvet-ink space-y-6">
      <div className="space-y-1.5">
        <span className={recipes.eyebrow}>ACCOUNT ATELIER</span>
        <h1 className="font-display font-semibold text-[32px] md:text-[38px] lg:text-[44px] leading-[1.1] text-velvet-plum">
          My{' '}
          <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-2">
            Orders
          </span>
        </h1>
        <p className="text-sm text-velvet-muted pt-1">
          View status, tracking, and details for all your past purchases.
        </p>
      </div>

      {error && (
        <InlineAlert tone="error" role="alert">
          {error}
        </InlineAlert>
      )}

      {orders.length === 0 ? (
        <EmptyCard
          icon={Package}
          title="No Orders Placed Yet"
          text="You haven’t ordered any atelier pieces yet. Discover our latest collections today."
          action={
            <Link to="/shop" className="inline-block">
              <Button>Shop Curations</Button>
            </Link>
          }
        />
      ) : (
        <>
          <div
            role="tablist"
            aria-label="Filter orders"
            className="flex gap-2.5 overflow-x-auto no-scrollbar py-1 px-0.5"
          >
            {TABS.map((t) => (
              <Chip
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                active={tab === t.key}
                label={t.label}
                count={counts[t.key]}
                onClick={() => setTab(t.key)}
              />
            ))}
          </div>

          {visible.length === 0 ? (
            <EmptyCard
              icon={Package}
              title="No orders in this view."
              text="Try another status filter above to view your other orders."
            />
          ) : (
            <ul className="space-y-4">
              {visible.map((order) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  payLeft={payTimeLeftMs(order, now)}
                  itemsSummary={itemsLabel(order)}
                  onPayNow={(orderId) => navigate(`/payment/${orderId}`)}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
