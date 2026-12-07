// Admin orders listing using DataTable (desktop table + mobile cards), FilterBar, and Plum Console pagination; props: none.
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { fetchAdminOrders, clearError } from '@/features/adminOrdersSlice.js';
import { formatDate, formatPrice } from '@/utils/formatters.js';
import { orderStatusCls, paymentStatusCls, statusLabel } from './ui/orderStyles.js';
import {
  PageHeader,
  Card,
  Btn,
  Field,
  Alert,
  DataTable,
  FilterBar,
  Pager,
  EmptyState,
} from './ui/kit.jsx';
import { inputCls } from './ui/helpers.js';
import { cn } from '@/utils/cn.js';

const PILL_SIZE = 'px-2.5 py-0.5 text-[10.5px] leading-tight whitespace-nowrap';

export default function AdminOrdersTable() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { orders, pagination, isLoading, error } = useSelector((state) => state.adminOrders);

  const [filters, setFilters] = useState({
    status: '',
    paymentStatus: '',
    page: 1,
  });

  useEffect(() => {
    dispatch(fetchAdminOrders(filters));
  }, [dispatch, filters]);

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value, page: 1 });
  };

  const handlePageChange = (newPage) => {
    setFilters({ ...filters, page: newPage });
  };

  const totalPages = Math.ceil((pagination.total || 0) / (pagination.limit || 20));
  const rangeStart = (filters.page - 1) * pagination.limit + 1;
  const rangeEnd = Math.min(filters.page * pagination.limit, pagination.total);

  const columns = [
    {
      key: 'order',
      header: 'Order',
      cell: (order) => (
        <div className="whitespace-nowrap">
          <div className="font-bold text-velvet-ink tabular-nums">
            #{order.orderNumber || order._id.slice(-8).toUpperCase()}
          </div>
          <div className="text-xs text-velvet-muted tabular-nums">
            {order.items.length} item{order.items.length > 1 ? 's' : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      hideBelow: 'lg',
      cell: (order) => (
        <span className="text-velvet-ink block max-w-[220px] truncate">
          {order.userId?.email || 'N/A'}
        </span>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      hideBelow: 'lg',
      cell: (order) => (
        <span className="text-velvet-muted whitespace-nowrap tabular-nums">
          {formatDate(order.createdAt)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (order) => (
        <span className={cn(orderStatusCls(order.status), PILL_SIZE)}>
          {statusLabel(order.status)}
        </span>
      ),
    },
    {
      key: 'payment',
      header: 'Payment',
      cell: (order) => (
        <span className={cn(paymentStatusCls(order.payment.status), PILL_SIZE)}>
          {statusLabel(order.payment.status)}
        </span>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      cell: (order) => (
        <span className="font-display font-semibold text-base text-velvet-plum tabular-nums whitespace-nowrap">
          {formatPrice(order.amount)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (order) => (
        <Link
          to={`/admin/orders/${order._id}`}
          className="text-velvet-purple font-bold underline underline-offset-4 hover:text-velvet-plum rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
        >
          Manage
        </Link>
      ),
    },
  ];

  const renderCard = (order) => (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-bold text-velvet-ink tabular-nums">
            #{order.orderNumber || order._id.slice(-8).toUpperCase()}
          </div>
          <div className="text-xs text-velvet-muted tabular-nums">
            {order.items.length} item{order.items.length > 1 ? 's' : ''}
          </div>
        </div>
        <div className="font-display font-semibold text-lg text-velvet-plum tabular-nums whitespace-nowrap">
          {formatPrice(order.amount)}
        </div>
      </div>

      <div className="text-xs text-velvet-muted space-y-0.5">
        <div className="truncate font-semibold text-velvet-ink">
          {order.userId?.email || 'N/A'}
        </div>
        <div>{formatDate(order.createdAt)}</div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <span className={cn(orderStatusCls(order.status), PILL_SIZE)}>
          {statusLabel(order.status)}
        </span>
        <span className={cn(paymentStatusCls(order.payment.status), PILL_SIZE)}>
          {statusLabel(order.payment.status)}
        </span>
      </div>

      <div className="pt-2 border-t border-velvet-line">
        <Btn
          variant="primary"
          className="w-full"
          onClick={() => navigate(`/admin/orders/${order._id}`)}
        >
          Manage Order
        </Btn>
      </div>
    </div>
  );

  return (
    <>
      <PageHeader title="Order Management">Total: {pagination.total} orders</PageHeader>

      {error && (
        <Alert tone="error" onClose={() => dispatch(clearError())} className="mb-4">
          {error}
        </Alert>
      )}

      <FilterBar
        onReset={() => setFilters({ status: '', paymentStatus: '', page: 1 })}
        resetLabel="Clear Filters"
      >
        <Field label="Order Status">
          <select
            id="statusFilter"
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className={inputCls}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </Field>

        <Field label="Payment Status">
          <select
            id="paymentFilter"
            value={filters.paymentStatus}
            onChange={(e) => handleFilterChange('paymentStatus', e.target.value)}
            className={inputCls}
          >
            <option value="">All Payments</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </Field>
      </FilterBar>

      <DataTable
        columns={columns}
        rows={orders}
        rowKey="_id"
        loading={isLoading && orders.length === 0}
        caption="Store orders"
        renderCard={renderCard}
        empty={
          <EmptyState
            icon={ShoppingBag}
            title="No orders found"
            description="No orders match the current filters."
          />
        }
      />

      {totalPages > 1 && orders.length > 0 && (
        <>
          <div className="md:hidden">
            <Pager page={filters.page} totalPages={totalPages} onPage={handlePageChange} />
          </div>

          <Card className="hidden md:flex items-center justify-between gap-4 px-4 py-3 mt-4">
            <p className="text-[13px] text-velvet-muted tabular-nums">
              Showing <span className="font-bold text-velvet-ink">{rangeStart}</span> to{' '}
              <span className="font-bold text-velvet-ink">{rangeEnd}</span> of{' '}
              <span className="font-bold text-velvet-ink">{pagination.total}</span> results
            </p>

            <nav aria-label="Pagination" className="flex items-center gap-1">
              <Btn
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(filters.page - 1)}
                disabled={filters.page === 1}
              >
                Previous
              </Btn>
              {[...Array(totalPages)].map((_, i) => {
                const pageNum = i + 1;
                const active = filters.page === pageNum;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => handlePageChange(pageNum)}
                    className={cn(
                      'min-w-[34px] h-[34px] px-2 rounded-console text-xs font-extrabold tabular-nums border transition-colors duration-fast focus-visible:outline-none focus-visible:border-velvet-purple focus-visible:ring-2 focus-visible:ring-velvet-purple/20',
                      active
                        ? 'bg-velvet-purple text-white border-velvet-purple'
                        : 'bg-white text-velvet-ink border-velvet-line hover:bg-velvet-lavender'
                    )}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <Btn
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(filters.page + 1)}
                disabled={filters.page === totalPages}
              >
                Next
              </Btn>
            </nav>
          </Card>
        </>
      )}
    </>
  );
}
