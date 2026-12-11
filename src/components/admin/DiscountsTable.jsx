// Admin discount codes list with Plum Console DataTable, mobile cards, DiscountStatusPill, and two-step delete; props: none.
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Tag } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { formatDate, formatPrice } from '@/utils/formatters.js';
import { fetchDiscounts, deleteDiscount, clearError } from '@/features/discountsSlice.js';
import {
  PageHeader,
  Btn,
  Alert,
  DataTable,
  EmptyState,
  TableSkeleton,
} from './ui/kit';
import DiscountStatusPill from './rules/DiscountStatusPill';
import { cn } from '@/utils/cn';

const getStatus = (discount) => {
  if (!discount.active) return { text: 'Inactive', color: 'gray' };

  const now = new Date();
  if (discount.startsAt && now < new Date(discount.startsAt)) {
    return { text: 'Scheduled', color: 'blue' };
  }
  if (discount.endsAt && now > new Date(discount.endsAt)) {
    return { text: 'Expired', color: 'red' };
  }
  if (discount.usageLimit && discount.usedCount >= discount.usageLimit) {
    return { text: 'Limit Reached', color: 'orange' };
  }
  return { text: 'Active', color: 'green' };
};

const formatDiscountValue = (discount) => {
  if (discount.type === 'percentage') {
    return `${discount.value}%`;
  }
  return formatPrice(discount.value);
};

export default function DiscountsTable() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { discounts, isLoading, error } = useSelector((state) => state.discounts);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    dispatch(fetchDiscounts());
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [dispatch]);

  const handleDelete = async (id) => {
    if (deleteConfirm === id) {
      if (timerRef.current) clearTimeout(timerRef.current);
      await dispatch(deleteDiscount(id));
      setDeleteConfirm(null);
    } else {
      if (timerRef.current) clearTimeout(timerRef.current);
      setDeleteConfirm(id);
      timerRef.current = setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  const renderValidPeriod = (discount, emptyText = 'No limit') => {
    if (!discount.startsAt && !discount.endsAt) {
      return <span>{emptyText}</span>;
    }
    return (
      <div className="space-y-0.5 tabular-nums">
        {discount.startsAt && <div>From: {formatDate(discount.startsAt)}</div>}
        {discount.endsAt && <div>To: {formatDate(discount.endsAt)}</div>}
      </div>
    );
  };

  const columns = [
    {
      key: 'code',
      header: 'Code',
      cell: (discount) => (
        <div className="min-w-[140px]">
          <div className="font-mono font-extrabold text-[13px] tracking-[0.04em] text-velvet-plum">
            {discount.code}
          </div>
          {discount.description && (
            <div className="text-xs text-velvet-muted mt-0.5 max-w-[260px] truncate">
              {discount.description}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      cell: (discount) => (
        <span className="capitalize text-velvet-ink">{discount.type}</span>
      ),
    },
    {
      key: 'value',
      header: 'Value',
      cell: (discount) => (
        <span className="font-extrabold text-velvet-plum tabular-nums whitespace-nowrap">
          {formatDiscountValue(discount)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (discount) => <DiscountStatusPill status={getStatus(discount)} />,
    },
    {
      key: 'usage',
      header: 'Usage',
      cell: (discount) => (
        <span className="tabular-nums text-velvet-ink whitespace-nowrap">
          {discount.usedCount} / {discount.usageLimit ? discount.usageLimit : '∞'}
        </span>
      ),
    },
    {
      key: 'validPeriod',
      header: 'Valid Period',
      hideBelow: 'lg',
      cell: (discount) => (
        <div className="text-xs text-velvet-muted whitespace-nowrap">
          {renderValidPeriod(discount)}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (discount) => {
        const armed = deleteConfirm === discount._id;
        return (
          <div className="flex justify-end items-center gap-3 whitespace-nowrap">
            <Link
              to={`/admin/discounts/${discount._id}/edit`}
              className="text-velvet-purple font-bold underline underline-offset-4 hover:text-velvet-plum rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
            >
              Edit
            </Link>
            <button
              type="button"
              onClick={() => handleDelete(discount._id)}
              className={cn(
                'rounded transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20',
                armed
                  ? 'px-2.5 py-1 rounded-console bg-velvet-plum hover:bg-velvet-plum-soft text-white text-xs font-extrabold'
                  : 'text-velvet-plum font-bold underline underline-offset-4 hover:text-velvet-purple px-1'
              )}
            >
              {armed ? 'Click again to confirm' : 'Delete'}
            </button>
          </div>
        );
      },
    },
  ];

  const renderCard = (discount) => {
    const status = getStatus(discount);
    const armed = deleteConfirm === discount._id;

    return (
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="font-mono font-extrabold text-sm tracking-[0.04em] text-velvet-plum truncate">
              {discount.code}
            </div>
            {discount.description && (
              <div className="text-xs text-velvet-muted mt-0.5 line-clamp-2">
                {discount.description}
              </div>
            )}
            <DiscountStatusPill status={status} className="mt-2" />
          </div>

          <div className="font-display font-semibold text-xl leading-tight text-velvet-plum tabular-nums whitespace-nowrap shrink-0">
            {formatDiscountValue(discount)}
          </div>
        </div>

        <div className="space-y-1 text-xs text-velvet-muted pt-2.5 border-t border-velvet-line">
          <div>
            <span>Type: </span>
            <span className="font-semibold text-velvet-ink capitalize">{discount.type}</span>
          </div>
          <div>
            <span>Usage: </span>
            <span className="font-semibold text-velvet-ink tabular-nums">
              {discount.usedCount} / {discount.usageLimit ? discount.usageLimit : '∞'}
            </span>
          </div>
          <div className="flex gap-1">
            <span className="shrink-0">Valid:</span>
            <div className="font-semibold text-velvet-ink">
              {renderValidPeriod(discount, 'No time limit')}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-velvet-line">
          <Btn
            variant="outline"
            size="sm"
            onClick={() => navigate(`/admin/discounts/${discount._id}/edit`)}
            className="w-full"
          >
            Edit
          </Btn>
          <Btn
            variant={armed ? 'danger' : 'dangerOutline'}
            size="sm"
            onClick={() => handleDelete(discount._id)}
            className={cn('w-full', armed && 'whitespace-normal text-center leading-tight py-1.5')}
          >
            {armed ? 'Click again to confirm' : 'Delete'}
          </Btn>
        </div>
      </div>
    );
  };

  return (
    <>
      <PageHeader
        title="Discount Codes"
        actions={
          <Btn onClick={() => navigate('/admin/discounts/new')}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Create Discount
          </Btn>
        }
      />

      {error && (
        <Alert tone="error" onClose={() => dispatch(clearError())} className="mb-4">
          {error}
        </Alert>
      )}

      {isLoading ? (
        <TableSkeleton rows={5} cols={7} />
      ) : (
        <DataTable
          columns={columns}
          rows={discounts}
          rowKey="_id"
          caption="Store discount codes"
          renderCard={renderCard}
          empty={
            <EmptyState
              icon={Tag}
              title="No discount codes yet"
              action={
                <Btn variant="outline" onClick={() => navigate('/admin/discounts/new')}>
                  Create your first discount
                </Btn>
              }
            />
          }
        />
      )}
    </>
  );
}
