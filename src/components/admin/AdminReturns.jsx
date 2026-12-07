// Admin return requests management screen with FilterBar, DataTable, StatusPill, Alert, and Modal; props: none.
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Undo2 } from 'lucide-react';
import {
  fetchReturns,
  approveReturn,
  rejectReturn,
  completeReturn,
  clearError,
  clearSuccess,
} from '@/features/returnsSlice.js';
import { formatDate, formatPrice } from '@/utils/formatters.js';
import { toast } from '@/utils/toast.js';
import { toneCls } from './ui/orderStyles.js';
import {
  PageHeader,
  Btn,
  Field,
  Alert,
  StatusPill,
  DataTable,
  FilterBar,
  Modal,
  EmptyState,
} from './ui/kit.jsx';
import { inputCls } from './ui/helpers.js';
import { cn } from '@/utils/cn.js';

const RETURN_TONES = {
  requested: 'yellow',
  approved: 'blue',
  pickup_scheduled: 'indigo',
  picked_up: 'purple',
  completed: 'green',
  rejected: 'red',
};

const STATUS_PILL_BASE =
  'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wide leading-tight whitespace-nowrap';

export default function AdminReturns() {
  const dispatch = useDispatch();
  const { returns, isLoading, error, success } = useSelector((state) => state.returns);

  const [statusFilter, setStatusFilter] = useState('');
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalAction, setModalAction] = useState(null);

  useEffect(() => {
    dispatch(fetchReturns({ status: statusFilter || undefined }));
  }, [dispatch, statusFilter]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => dispatch(clearSuccess()), 3000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [success, dispatch]);

  const handleAction = (returnOrder, action) => {
    setSelectedReturn(returnOrder);
    setModalAction(action);
    setAdminNotes('');
    setShowModal(true);
  };

  const confirmAction = async () => {
    if (!selectedReturn) return;

    try {
      if (modalAction === 'approve') {
        await dispatch(approveReturn({ orderId: selectedReturn._id, adminNotes })).unwrap();
      } else if (modalAction === 'reject') {
        await dispatch(rejectReturn({ orderId: selectedReturn._id, adminNotes })).unwrap();
      } else if (modalAction === 'complete') {
        await dispatch(completeReturn({ orderId: selectedReturn._id })).unwrap();
      }
      setShowModal(false);
      dispatch(fetchReturns({ status: statusFilter || undefined }));
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Action failed');
    }
  };

  const getStatusBadge = (status) => toneCls(RETURN_TONES[status] || 'gray');

  const modalTitle =
    modalAction === 'approve'
      ? 'Approve Return'
      : modalAction === 'reject'
        ? 'Reject Return'
        : 'Complete Return';

  const columns = [
    {
      key: 'order',
      header: 'Order',
      cell: (ret) => (
        <div className="whitespace-nowrap">
          <div className="font-bold text-velvet-ink tabular-nums">{ret.orderNumber}</div>
          <div className="text-xs font-bold text-velvet-plum tabular-nums">
            {formatPrice(ret.amount)}
          </div>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      cell: (ret) => (
        <div className="min-w-0 max-w-[200px]">
          <div className="font-semibold text-velvet-ink truncate">
            {ret.userId?.name || 'N/A'}
          </div>
          <div className="text-xs text-velvet-muted truncate">{ret.userId?.email}</div>
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Reason',
      cell: (ret) => (
        <div
          className="text-velvet-ink max-w-[220px] truncate"
          title={ret.returnRequest?.reason}
        >
          {ret.returnRequest?.reason}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (ret) => (
        <span className={cn(STATUS_PILL_BASE, getStatusBadge(ret.returnRequest?.status))}>
          {ret.returnRequest?.status?.replace(/_/g, ' ')}
        </span>
      ),
    },
    {
      key: 'requested',
      header: 'Requested',
      hideBelow: 'lg',
      cell: (ret) => (
        <span className="text-velvet-muted whitespace-nowrap tabular-nums">
          {formatDate(ret.returnRequest?.requestedAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (ret) => {
        const st = ret.returnRequest?.status;
        return (
          <div className="flex justify-end items-center gap-3 whitespace-nowrap">
            {st === 'requested' && (
              <>
                <button
                  type="button"
                  onClick={() => handleAction(ret, 'approve')}
                  className="text-velvet-purple font-bold hover:underline underline-offset-4 rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => handleAction(ret, 'reject')}
                  className="text-velvet-plum font-bold underline underline-offset-4 hover:text-velvet-purple rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
                >
                  Reject
                </button>
              </>
            )}
            {['approved', 'pickup_scheduled', 'picked_up'].includes(st) && (
              <button
                type="button"
                onClick={() => handleAction(ret, 'complete')}
                className="text-velvet-purple font-bold hover:underline underline-offset-4 rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
              >
                Mark Complete
              </button>
            )}
            {st === 'completed' && <StatusPill tone="good">Completed</StatusPill>}
            {st === 'rejected' && <StatusPill tone="bad">Rejected</StatusPill>}
          </div>
        );
      },
    },
  ];

  const renderCard = (ret) => {
    const st = ret.returnRequest?.status;
    return (
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-sm font-bold text-velvet-ink tabular-nums">{ret.orderNumber}</div>
            <span className={cn(STATUS_PILL_BASE, 'mt-1.5', getStatusBadge(st))}>
              {st?.replace(/_/g, ' ')}
            </span>
          </div>
          <div className="font-display font-semibold text-lg text-velvet-plum tabular-nums whitespace-nowrap">
            {formatPrice(ret.amount)}
          </div>
        </div>

        <div className="text-xs text-velvet-muted space-y-1">
          <div className="font-bold text-velvet-ink">{ret.userId?.name || 'N/A'}</div>
          <div className="truncate">{ret.userId?.email}</div>
          <div>
            <span className="font-bold text-velvet-ink">Reason: </span>
            {ret.returnRequest?.reason || 'No reason provided'}
          </div>
          <div>Requested: {formatDate(ret.returnRequest?.requestedAt)}</div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-velvet-line">
          {st === 'requested' && (
            <>
              <Btn
                variant="primary"
                size="sm"
                className="flex-1"
                onClick={() => handleAction(ret, 'approve')}
              >
                Approve
              </Btn>
              <Btn
                variant="dangerOutline"
                size="sm"
                className="flex-1"
                onClick={() => handleAction(ret, 'reject')}
              >
                Reject
              </Btn>
            </>
          )}
          {['approved', 'pickup_scheduled', 'picked_up'].includes(st) && (
            <Btn
              variant="primary"
              size="sm"
              className="flex-1"
              onClick={() => handleAction(ret, 'complete')}
            >
              Mark Complete
            </Btn>
          )}
          {st === 'completed' && (
            <div className="w-full flex justify-center">
              <StatusPill tone="good">Completed</StatusPill>
            </div>
          )}
          {st === 'rejected' && (
            <div className="w-full flex justify-center">
              <StatusPill tone="bad">Rejected</StatusPill>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <PageHeader title="Return Requests" />

      {error && (
        <Alert tone="error" onClose={() => dispatch(clearError())} className="mb-4">
          {error}
        </Alert>
      )}

      {success && (
        <Alert tone="success" className="mb-4">
          {success}
        </Alert>
      )}

      <FilterBar>
        <Field label="Status" className="sm:col-span-2 lg:col-span-4 max-w-[360px]">
          <select
            aria-label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={inputCls}
          >
            <option value="">All Returns</option>
            <option value="requested">Pending</option>
            <option value="approved">Approved</option>
            <option value="pickup_scheduled">Pickup Scheduled</option>
            <option value="picked_up">Picked Up</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
          </select>
        </Field>
      </FilterBar>

      <DataTable
        columns={columns}
        rows={returns}
        rowKey="_id"
        loading={isLoading}
        caption="Customer return requests"
        renderCard={renderCard}
        empty={
          <EmptyState
            icon={Undo2}
            title="No return requests found"
            description="No return requests match the selected status."
          />
        }
      />

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={modalTitle}
        footer={
          <>
            <Btn variant="outline" onClick={() => setShowModal(false)}>
              Cancel
            </Btn>
            <Btn
              variant={modalAction === 'reject' ? 'danger' : 'primary'}
              busy={isLoading}
              onClick={confirmAction}
            >
              {isLoading ? 'Processing...' : 'Confirm'}
            </Btn>
          </>
        }
      >
        <div className="space-y-4">
          <div className="bg-velvet-lavender/50 border border-velvet-line rounded-console p-3.5 text-[13px] space-y-1">
            <p className="text-velvet-muted">
              <span className="font-bold text-velvet-ink">Order:</span>{' '}
              <span className="tabular-nums">{selectedReturn?.orderNumber}</span>
            </p>
            <p className="text-velvet-muted">
              <span className="font-bold text-velvet-ink">Return reason:</span>{' '}
              {selectedReturn?.returnRequest?.reason}
            </p>
          </div>

          {modalAction !== 'complete' && (
            <Field label={modalAction === 'reject' ? 'Admin Notes (Reason)' : 'Admin Notes'}>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                className={inputCls}
                placeholder={
                  modalAction === 'reject' ? 'Reason for rejection...' : 'Optional notes...'
                }
              />
            </Field>
          )}

          {modalAction === 'complete' && (
            <div className="bg-velvet-lavender border border-dashed border-velvet-purple text-velvet-ink text-[13px] rounded-console p-3">
              This will create a refund request for this order.
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
