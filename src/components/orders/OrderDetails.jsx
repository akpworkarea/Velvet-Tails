// src/components/orders/OrderDetails.jsx – GET /orders/:id/track (there is no GET /orders/:id), guide §8.4 / §10.5
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Clock, FileText, CreditCard } from 'lucide-react';

import { trackOrder, cancelOrder, clearError, clearCurrentOrder } from '@/features/ordersSlice.js';
import { requestReturn, clearError as clearReturnError } from '@/features/returnsSlice.js';
import { formatDate, formatPrice } from '@/utils/formatters.js';
import { downloadPdf, blobErrMsg } from '@/services/api.js';
import { RETURN_DAYS } from '@/config/storeRules.js';
import usePageTitle from '@/hooks/usePageTitle';
import ConfirmModal from '@/components/common/ConfirmModal.jsx';
import Button from '@/components/store/ui/Button';
import InlineAlert from '@/components/store/ui/InlineAlert';
import StickerCard from '@/components/store/ui/StickerCard';
import StatusScreen from '@/components/store/ui/StatusScreen';
import SummaryRow from '@/components/store/ui/SummaryRow';
import TotalRow from '@/components/store/ui/TotalRow';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';
import OrderStatusBadge from './OrderStatusBadge';
import OrderTimeline from './OrderTimeline';
import OrderItemRow from './OrderItemRow';
import ShipmentCard from './ShipmentCard';
import { orderNo, payTimeLeftMs, mmss, canCancel, canReturn, PAYMENT_LABEL, REFUND_LABEL, RETURN_LABEL } from './orderUtils';

export default function OrderDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentOrder, isLoading, error, cancelInfo } = useSelector((s) => s.orders);
  const { isLoading: returnLoading, error: returnError } = useSelector((s) => s.returns);

  const [cancelReason, setCancelReason] = useState('');
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [returnReason, setReturnReason] = useState('');
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [invoiceError, setInvoiceError] = useState('');
  const [retErr, setRetErr] = useState('');
  const [now, setNow] = useState(Date.now());

  usePageTitle(currentOrder ? `Order ${orderNo(currentOrder)}` : 'Order');

  useEffect(() => {
    dispatch(clearCurrentOrder()); // never flash the previously viewed order
    dispatch(trackOrder(id));
    return () => { dispatch(clearError()); dispatch(clearReturnError()); };
  }, [dispatch, id]);

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const isStale = currentOrder && currentOrder._id !== id;
  if (isLoading && (!currentOrder || isStale)) {
    return (
      <div className="py-20 text-center font-body space-y-3" role="status">
        <div className="w-[34px] h-[34px] rounded-full border-3 border-velvet-lavender-deep border-t-velvet-purple animate-spin motion-reduce:animate-none mx-auto" />
        <p className="text-sm font-semibold text-velvet-muted">Loading order details…</p>
      </div>
    );
  }
  if (!currentOrder || isStale) {
    return (
      <StatusScreen
        tone="error"
        title="Order not found"
        message={error || 'We couldn’t retrieve the details for this order.'}
        actions={[{ label: 'Back to orders', onClick: () => navigate('/account/orders') }]}
      />
    );
  }

  const o = currentOrder;
  const payLeft = payTimeLeftMs(o, now);

  const confirmCancellation = async () => {
    setShowConfirm(false);
    const res = await dispatch(cancelOrder({ orderId: id, reason: cancelReason }));
    if (cancelOrder.fulfilled.match(res)) { setShowCancelForm(false); setCancelReason(''); }
  };

  const submitReturn = async () => {
    if (!returnReason.trim()) return setRetErr('Please tell us why you’d like to return this order.');
    setRetErr('');
    const res = await dispatch(requestReturn({ orderId: id, reason: returnReason.trim() }));
    if (requestReturn.fulfilled.match(res)) { setShowReturnForm(false); setReturnReason(''); dispatch(trackOrder(id)); }
  };

  const invoice = async () => {
    setDownloading(true); setInvoiceError('');
    try { await downloadPdf(`/orders/${id}/invoice`, `Invoice-${orderNo(o)}.pdf`); } catch (e) { setInvoiceError(await blobErrMsg(e)); } finally { setDownloading(false); }
  };

  return (
    <div className="font-body text-velvet-ink space-y-6 md:space-y-8">
      <div>
        <Link
          to="/account/orders"
          className={cn(
            'inline-flex items-center gap-2 min-h-[44px] px-1 -ml-1 mb-2 text-sm font-extrabold text-velvet-plum hover:text-velvet-purple rounded-full transition-colors',
            recipes.focusRing
          )}
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to all orders</span>
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b-2 border-dashed border-velvet-lavender-deep pb-5">
          <div>
            <span className={cn(recipes.eyebrow, 'mb-1')}>Order summary</span>
            <h1 className="font-display font-semibold text-[28px] md:text-[36px] leading-tight text-velvet-plum">
              Order #{orderNo(o)}
            </h1>
            <p className="text-sm text-velvet-muted flex items-center gap-1.5 mt-1.5">
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Placed on {formatDate(o.createdAt)}</span>
            </p>
          </div>
          <OrderStatusBadge status={o.status} size="lg" className="w-fit" />
        </div>
      </div>

      {payLeft > 0 && (
        <InlineAlert tone="soft" role="status">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-velvet-plum">
              <span className="font-extrabold">Payment pending.</span> Complete it within{' '}
              <span className="inline-block min-w-[44px] font-extrabold tabular-nums">{mmss(payLeft)}</span> or the order is cancelled automatically.
            </p>
            <Button
              type="button"
              onClick={() => navigate(`/payment/${o._id}`)}
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 text-xs shrink-0"
            >
              <CreditCard className="w-4 h-4" aria-hidden="true" />
              <span>Pay now</span>
            </Button>
          </div>
        </InlineAlert>
      )}

      <StickerCard fill="white" shadow="md" className="p-5 md:p-7 lg:px-9">
        <OrderTimeline order={o} />
      </StickerCard>

      {(error || cancelInfo) && (
        <InlineAlert
          tone={error ? 'error' : 'success'}
          role={error ? 'alert' : 'status'}
          onDismiss={() => dispatch(clearError())}
          dismissLabel="Dismiss"
        >
          {error || `Order cancelled. ${cancelInfo}`}
        </InlineAlert>
      )}

      <ShipmentCard logistics={o.logistics} />

      <StickerCard fill="white" shadow="md" className="p-5 md:p-7 space-y-7">
        <div>
          <h2 className="font-display font-semibold text-lg md:text-xl text-velvet-plum mb-4">
            Purchased pieces
          </h2>
          <ul className="space-y-4">
            {o.items.map((it) => (
              <OrderItemRow key={it._id || `${it.productId}-${it.variantId}`} item={it} />
            ))}
          </ul>
        </div>

        <div className="pt-6 border-t-2 border-dashed border-velvet-lavender-deep grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 text-sm">
          <div>
            <h2 className="font-display font-semibold text-lg text-velvet-plum mb-2.5">
              Shipping destination
            </h2>
            <div className="space-y-1 text-velvet-muted leading-relaxed">
              <p className="font-bold text-velvet-plum">{o.shippingAddress?.name}</p>
              <p>{o.shippingAddress?.phone}</p>
              <p>{o.shippingAddress?.street}</p>
              <p>
                {o.shippingAddress?.city}, {o.shippingAddress?.state} {o.shippingAddress?.pincode}
              </p>
              <p>{o.shippingAddress?.country || 'India'}</p>
            </div>
          </div>

          <div>
            <h2 className="font-display font-semibold text-lg text-velvet-plum mb-2.5">Payment</h2>
            <div className="space-y-1.5 text-velvet-muted">
              <p>
                Status:{' '}
                <span className="font-bold text-velvet-plum">
                  {PAYMENT_LABEL[o.payment?.status] || o.payment?.status}
                </span>
              </p>
              <p>
                Method:{' '}
                <span className="font-bold uppercase text-velvet-plum">
                  {o.payment?.method || 'PayU'}
                </span>
              </p>
              {o.payment?.paidAt && <p>Paid on {formatDate(o.payment.paidAt)}</p>}
              {REFUND_LABEL[o.refundStatus] && (
                <p>
                  Refund:{' '}
                  <span className="font-bold text-velvet-plum">{REFUND_LABEL[o.refundStatus]}</span>
                </p>
              )}
            </div>

            {o.payment?.status === 'paid' && (
              <Button
                type="button"
                variant="outline"
                onClick={invoice}
                disabled={downloading}
                className="mt-4 w-full sm:w-auto min-h-[44px] px-5 py-2 text-xs shadow-sticker-sm disabled:shadow-none"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>{downloading ? 'Downloading…' : 'Download invoice (PDF)'}</span>
              </Button>
            )}
            {invoiceError && (
              <InlineAlert tone="error" role="alert" className="mt-3">
                {invoiceError}
              </InlineAlert>
            )}
          </div>
        </div>

        <div className="pt-6 border-t-2 border-dashed border-velvet-lavender-deep">
          <h2 className="font-display font-semibold text-lg text-velvet-plum mb-4">
            Financial breakdown
          </h2>
          <dl className="space-y-2.5 max-w-[420px]">
            <SummaryRow label="Subtotal" value={formatPrice(o.subtotal)} />
            {o.discount > 0 && (
              <SummaryRow
                label={`Discount${o.discountCode ? ` (${o.discountCode})` : ''}`}
                value={formatPrice(o.discount)}
                tone="discount"
              />
            )}
            <SummaryRow label="Tax" value={formatPrice(o.tax)} />
            <SummaryRow
              label="Shipping"
              value={o.shippingCost > 0 ? formatPrice(o.shippingCost) : 'Free'}
              tone={o.shippingCost > 0 ? 'normal' : 'free'}
            />
            <TotalRow
              label="Grand total"
              value={formatPrice(o.amount)}
              divider="top"
              className="mt-3"
            />
          </dl>
        </div>

        {canCancel(o) && (
          <div className="pt-6 border-t-2 border-dashed border-velvet-lavender-deep">
            {!showCancelForm ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCancelForm(true)}
                className="w-full sm:w-auto min-h-[44px]"
              >
                Cancel order
              </Button>
            ) : (
              <div className="space-y-3.5 max-w-lg bg-velvet-lavender border-3 border-dashed border-velvet-plum rounded-2xl p-5">
                <h3 className="font-display font-semibold text-lg text-velvet-plum">
                  Cancel this order?
                </h3>
                <textarea
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className={cn(
                    'w-full p-3.5 border-3 border-velvet-plum rounded-2xl text-base bg-white text-velvet-ink placeholder:text-velvet-muted/70',
                    recipes.focusRing
                  )}
                  placeholder="Reason (optional)"
                />
                {o.payment?.status === 'paid' && (
                  <p className="text-xs font-semibold text-velvet-plum">
                    Since this order is paid, a refund request is created automatically.
                  </p>
                )}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => setShowConfirm(true)}
                    disabled={isLoading}
                    className={cn(
                      'w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-full bg-velvet-plum hover:bg-velvet-ink text-white border-3 border-velvet-plum shadow-sticker-sm text-xs font-extrabold uppercase tracking-wider disabled:opacity-50 disabled:shadow-none transition-colors',
                      recipes.stickerInteractive,
                      recipes.focusRing
                    )}
                  >
                    {isLoading ? 'Cancelling…' : 'Confirm cancellation'}
                  </button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => { setShowCancelForm(false); setCancelReason(''); }}
                    className="w-full sm:w-auto min-h-[44px] px-5 py-2 text-xs"
                  >
                    Keep order
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {o.status === 'cancelled' && (
          <div className="pt-6 border-t-2 border-dashed border-velvet-lavender-deep">
            <div className="bg-velvet-lavender border-3 border-dashed border-velvet-plum rounded-2xl p-5 text-sm text-velvet-plum space-y-1">
              <h3 className="font-display font-semibold text-lg text-velvet-plum">
                Order cancelled{o.cancelledBy === 'system' ? ' (payment not completed)' : ''}
              </h3>
              {o.cancellationReason && <p>Reason: {o.cancellationReason}</p>}
              {o.cancelledAt && <p className="text-velvet-muted">Cancelled on {formatDate(o.cancelledAt)}</p>}
              {o.refundStatus === 'requested' && (
                <p className="pt-1 font-semibold">
                  Your refund will be processed within 5–7 business days.
                </p>
              )}
            </div>
          </div>
        )}

        {o.status === 'delivered' && (
          <div className="pt-6 border-t-2 border-dashed border-velvet-lavender-deep">
            {o.returnRequest?.requested ? (
              <div className="bg-velvet-lavender border-3 border-dashed border-velvet-plum rounded-2xl p-5 text-sm text-velvet-plum space-y-1">
                <h3 className="font-display font-semibold text-lg text-velvet-plum">
                  {RETURN_LABEL[o.returnRequest.status] || 'Return requested'}
                </h3>
                <p>Reason: {o.returnRequest.reason}</p>
                {o.returnRequest.adminNotes && <p>Note from us: {o.returnRequest.adminNotes}</p>}
                {o.returnRequest.returnAwb && (
                  <p>
                    Return AWB: {o.returnRequest.returnAwb}
                    {o.returnRequest.returnCourier ? ` (${o.returnRequest.returnCourier})` : ''}
                  </p>
                )}
              </div>
            ) : canReturn(o, RETURN_DAYS) ? (
              !showReturnForm ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-sm text-velvet-muted">
                    Need a return? Eligible within {RETURN_DAYS} days of delivery.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowReturnForm(true)}
                    className={cn(
                      'w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-full bg-velvet-plum hover:bg-velvet-ink text-white border-3 border-velvet-plum shadow-sticker-sm text-xs font-extrabold uppercase tracking-wider shrink-0 transition-colors',
                      recipes.stickerInteractive,
                      recipes.focusRing
                    )}
                  >
                    Request return
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5 max-w-lg bg-velvet-lavender border-3 border-dashed border-velvet-plum rounded-2xl p-5">
                  <h3 className="font-display font-semibold text-lg text-velvet-plum">
                    Request return
                  </h3>
                  {(retErr || returnError) && (
                    <InlineAlert tone="error" role="alert">
                      {retErr || returnError}
                    </InlineAlert>
                  )}
                  <textarea
                    rows={3}
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    className={cn(
                      'w-full p-3.5 border-3 border-velvet-plum rounded-2xl text-base bg-white text-velvet-ink placeholder:text-velvet-muted/70',
                      recipes.focusRing
                    )}
                    placeholder="Describe the reason for your return…"
                  />
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      type="button"
                      onClick={submitReturn}
                      disabled={returnLoading}
                      className="w-full sm:w-auto min-h-[44px] px-6 py-2 text-xs shadow-sticker-sm disabled:shadow-none"
                    >
                      {returnLoading ? 'Submitting…' : 'Submit request'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => { setShowReturnForm(false); setReturnReason(''); }}
                      className="w-full sm:w-auto min-h-[44px] px-5 py-2 text-xs"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )
            ) : (
              <p className="text-sm text-velvet-muted">
                {o.logistics?.deliveredAt
                  ? 'The return window has closed for this order.'
                  : 'Returns are unavailable for this order. Please contact us.'}
              </p>
            )}
          </div>
        )}
      </StickerCard>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={confirmCancellation}
        title="Cancel order?"
        message="This can’t be undone."
        confirmText="Yes, cancel order"
        cancelText="Keep order"
        type="danger"
      />
    </div>
  );
}
