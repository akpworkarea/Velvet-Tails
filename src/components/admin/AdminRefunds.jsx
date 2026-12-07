// Admin refund requests management screen with Plum Console Tabs, DataTable, ConfirmDialog, and Modal; props: none.
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import {
  fetchRefunds,
  approveRefund,
  rejectRefund,
  setFilter,
  clearError,
} from '@/features/refundsSlice.js';
import { formatDate, formatPrice } from '@/utils/formatters.js';
import { toast } from '@/utils/toast.js';
import { toneCls } from './ui/orderStyles.js';
import {
  PageHeader,
  Btn,
  Field,
  Alert,
  DataTable,
  Modal,
  ConfirmDialog,
  EmptyState,
} from './ui/kit.jsx';
import Tabs from './ui/Tabs.jsx';
import { inputCls } from './ui/helpers.js';
import { cn } from '@/utils/cn.js';

const REFUND_TABS = [
  { value: 'requested', label: 'requested' },
  { value: 'processing', label: 'processing' },
  { value: 'refunded', label: 'refunded' },
  { value: 'failed', label: 'failed' },
];

const STATUS_PILL_BASE =
  'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wide leading-tight whitespace-nowrap';

export default function AdminRefunds() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { refunds, isLoading, error, currentFilter } = useSelector((state) => state.refunds);

  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedRefund, setSelectedRefund] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    dispatch(fetchRefunds({ status: currentFilter }));
  }, [dispatch, currentFilter]);

  const handleFilterChange = (status) => {
    dispatch(setFilter(status));
    dispatch(fetchRefunds({ status }));
  };

  const handleApproveClick = (refund) => {
    setSelectedRefund(refund);
    setShowApproveModal(true);
  };

  const handleRejectClick = (refund) => {
    setSelectedRefund(refund);
    setShowRejectModal(true);
    setRejectReason('');
  };

  const confirmApprove = async () => {
    try {
      await dispatch(approveRefund(selectedRefund._id)).unwrap();
      toast.success('Refund approved and sent to PayU.');
      setShowApproveModal(false);
      setSelectedRefund(null);
    } catch (err) {
      setShowApproveModal(false);
      toast.error(typeof err === 'string' ? err : 'Failed to approve refund');
    }
  };

  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      await dispatch(rejectRefund({ orderId: selectedRefund._id, reason: rejectReason })).unwrap();
      toast.success('Refund request rejected.');
      setShowRejectModal(false);
      setSelectedRefund(null);
      setRejectReason('');
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Failed to reject refund');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      requested: 'yellow',
      processing: 'blue',
      refunded: 'green',
      failed: 'red',
    };
    return colors[status] || 'gray';
  };

  const columns = [
    {
      key: 'order',
      header: 'Order',
      cell: (refund) => (
        <span className="font-bold text-velvet-ink tabular-nums whitespace-nowrap">
          {refund.orderNumber}
        </span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      cell: (refund) => (
        <div className="min-w-0 max-w-[200px]">
          <div className="font-semibold text-velvet-ink truncate">
            {refund.userId?.name || 'N/A'}
          </div>
          <div className="text-xs text-velvet-muted truncate">{refund.userId?.email}</div>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      cell: (refund) => (
        <span className="font-bold text-velvet-plum tabular-nums whitespace-nowrap">
          {formatPrice(refund.amount)}
        </span>
      ),
    },
    {
      key: 'reason',
      header: 'Reason',
      cell: (refund) => (
        <span
          className="text-velvet-ink block max-w-[220px] truncate"
          title={refund.refundReason || undefined}
        >
          {refund.refundReason || 'No reason provided'}
        </span>
      ),
    },
    {
      key: 'requested',
      header: 'Requested',
      hideBelow: 'lg',
      cell: (refund) => (
        <span className="text-velvet-muted whitespace-nowrap tabular-nums">
          {formatDate(refund.refundRequestedAt)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (refund) => (
        <span className={cn(STATUS_PILL_BASE, toneCls(getStatusColor(refund.refundStatus)))}>
          {refund.refundStatus}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (refund) => (
        <div className="flex justify-end items-center gap-3 whitespace-nowrap">
          <Link
            to={`/admin/orders/${refund._id}`}
            className="text-velvet-purple font-bold underline underline-offset-4 hover:text-velvet-plum rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
          >
            View
          </Link>
          {refund.refundStatus === 'requested' && (
            <>
              <button
                type="button"
                onClick={() => handleApproveClick(refund)}
                className="text-velvet-purple font-bold hover:underline underline-offset-4 rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => handleRejectClick(refund)}
                className="text-velvet-plum font-bold underline underline-offset-4 hover:text-velvet-purple rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
              >
                Reject
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  const renderCard = (refund) => (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-bold text-velvet-ink tabular-nums">
            {refund.orderNumber}
          </div>
          <span
            className={cn(
              STATUS_PILL_BASE,
              'mt-1.5',
              toneCls(getStatusColor(refund.refundStatus))
            )}
          >
            {refund.refundStatus}
          </span>
        </div>
        <div className="font-display font-semibold text-lg text-velvet-plum tabular-nums whitespace-nowrap">
          {formatPrice(refund.amount)}
        </div>
      </div>

      <div className="text-xs text-velvet-muted space-y-1">
        <div className="font-bold text-velvet-ink">{refund.userId?.name || 'N/A'}</div>
        <div className="truncate">{refund.userId?.email}</div>
        <div>
          <span className="font-bold text-velvet-ink">Reason: </span>
          {refund.refundReason || 'No reason provided'}
        </div>
        <div>Requested: {formatDate(refund.refundRequestedAt)}</div>
      </div>

      <div className="flex flex-wrap gap-2 pt-2 border-t border-velvet-line">
        <Btn
          variant="primary"
          size="sm"
          className="flex-1"
          onClick={() => navigate(`/admin/orders/${refund._id}`)}
        >
          View
        </Btn>
        {refund.refundStatus === 'requested' && (
          <>
            <Btn
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => handleApproveClick(refund)}
            >
              Approve
            </Btn>
            <Btn
              variant="dangerOutline"
              size="sm"
              className="flex-1"
              onClick={() => handleRejectClick(refund)}
            >
              Reject
            </Btn>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      <PageHeader title="Refund Requests">Manage customer refund requests</PageHeader>

      {error && (
        <Alert tone="error" onClose={() => dispatch(clearError())} className="mb-4">
          {error}
        </Alert>
      )}

      <Tabs items={REFUND_TABS} value={currentFilter} onChange={handleFilterChange} />

      <DataTable
        columns={columns}
        rows={refunds}
        rowKey="_id"
        loading={isLoading}
        caption="Customer refund requests"
        renderCard={renderCard}
        empty={
          <EmptyState
            icon={RotateCcw}
            title={`No ${currentFilter} refunds found`}
            description="Switch tabs above to inspect refunds in other states."
          />
        }
      />

      {selectedRefund && (
        <ConfirmDialog
          isOpen={showApproveModal}
          onClose={() => setShowApproveModal(false)}
          onConfirm={confirmApprove}
          title="Approve Refund?"
          message={`Are you sure you want to approve this refund?\n\nOrder: ${selectedRefund.orderNumber}\nAmount: ${formatPrice(selectedRefund.amount)}\nReason: ${selectedRefund.refundReason}\n\nThis will initiate a PayU refund and credit the customer's account.`}
          confirmText="Approve Refund"
          cancelText="Cancel"
          type="primary"
        />
      )}

      <Modal
        open={Boolean(selectedRefund && showRejectModal)}
        onClose={() => setShowRejectModal(false)}
        title="Reject Refund?"
        footer={
          <>
            <Btn variant="outline" onClick={() => setShowRejectModal(false)}>
              Cancel
            </Btn>
            <Btn variant="danger" onClick={confirmReject}>
              Reject Refund
            </Btn>
          </>
        }
      >
        {selectedRefund && (
          <div className="space-y-4">
            <div className="bg-velvet-lavender/50 border border-velvet-line rounded-console p-3.5 text-[13.5px] space-y-1">
              <p className="text-velvet-muted">
                <span className="font-bold text-velvet-ink">Order:</span>{' '}
                {selectedRefund.orderNumber}
              </p>
              <p className="text-velvet-muted">
                <span className="font-bold text-velvet-ink">Amount:</span>{' '}
                <span className="font-bold text-velvet-plum tabular-nums">
                  {formatPrice(selectedRefund.amount)}
                </span>
              </p>
            </div>

            <Field label="Rejection Reason *" required>
              <textarea
                id="rejectReason"
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className={inputCls}
                placeholder="Explain why this refund is being rejected..."
              />
            </Field>
          </div>
        )}
      </Modal>
    </>
  );
}
