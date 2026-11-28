// src/components/orders/OrderDetails.jsx – GET /orders/:id/track (there is no GET /orders/:id), guide §8.4 / §10.5
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Clock, FileText, Truck, CreditCard } from 'lucide-react';

import { trackOrder, cancelOrder, clearError, clearCurrentOrder } from '@/features/ordersSlice.js';
import { requestReturn, clearError as clearReturnError } from '@/features/returnsSlice.js';
import { formatDate, formatPrice } from '@/utils/formatters.js';
import { downloadPdf, blobErrMsg } from '@/services/api.js';
import { RETURN_DAYS } from '@/config/storeRules.js';
import usePageTitle from '@/hooks/usePageTitle';
import ConfirmModal from '@/components/common/ConfirmModal.jsx';
import OrderStatusBadge from './OrderStatusBadge';
import OrderTimeline from './OrderTimeline';
import { orderNo, payTimeLeftMs, mmss, canCancel, canReturn, PAYMENT_LABEL, REFUND_LABEL, RETURN_LABEL, LOGISTICS_LABEL } from './orderUtils';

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
      <div className="py-24 text-center font-body space-y-3" role="status">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-velvet-purple mx-auto" />
        <p className="text-xs text-velvet-muted">Loading order details…</p>
      </div>
    );
  }
  if (!currentOrder || isStale) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center font-body space-y-4">
        <h1 className="font-display text-2xl sm:text-3xl">Order not found</h1>
        <p className="text-xs text-velvet-muted">{error || 'We couldn’t retrieve the details for this order.'}</p>
        <button onClick={() => navigate('/account/orders')} className="px-6 py-2.5 bg-velvet-purple hover:bg-velvet-purple-dark text-white rounded-lg text-xs font-semibold uppercase tracking-wider">Back to orders</button>
      </div>
    );
  }

  const o = currentOrder;
  const payLeft = payTimeLeftMs(o, now);
  const lg = o.logistics;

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
    <div className="py-8 font-body text-velvet-ink">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        <div>
          <Link to="/account/orders" className="inline-flex items-center gap-1.5 text-xs text-velvet-muted hover:text-velvet-purple mb-3"><ArrowLeft className="w-3.5 h-3.5" /><span>Back to all orders</span></Link>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-velvet-line pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark block mb-1">Order summary</span>
              <h1 className="font-display text-2xl sm:text-3xl">Order #{orderNo(o)}</h1>
              <p className="text-xs text-velvet-muted flex items-center gap-1.5 mt-1"><Clock className="w-3.5 h-3.5" /> Placed on {formatDate(o.createdAt)}</p>
            </div>
            <OrderStatusBadge status={o.status} className="w-fit !text-xs !px-3.5 !py-1" />
          </div>
        </div>

        {payLeft > 0 && (
          <div role="status" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <p><span className="font-bold">Payment pending.</span> Complete it within <span className="font-bold tabular-nums">{mmss(payLeft)}</span> or the order is cancelled automatically.</p>
            <button type="button" onClick={() => navigate(`/payment/${o._id}`)} className="px-5 py-2.5 rounded-lg bg-velvet-purple hover:bg-velvet-purple-dark text-white font-bold uppercase tracking-wider"><CreditCard className="inline w-3.5 h-3.5 mr-1.5" />Pay now</button>
          </div>
        )}

        <div className="bg-white border border-velvet-line rounded-3xl shadow-card px-4 sm:px-10 py-6"><OrderTimeline order={o} /></div>

        {(error || cancelInfo) && (
          <div role={error ? 'alert' : 'status'} className={`p-3 rounded-xl text-xs flex justify-between items-center border ${error ? 'bg-red-50 border-red-200 text-red-700' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
            <span>{error || `Order cancelled. ${cancelInfo}`}</span>
            <button onClick={() => dispatch(clearError())} aria-label="Dismiss" className="font-bold p-1">✕</button>
          </div>
        )}

        {lg?.awb || lg?.courierName ? (
          <div className="bg-white border border-velvet-line rounded-3xl p-6 shadow-card flex items-start gap-4 text-xs">
            <span className="w-10 h-10 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center shrink-0"><Truck className="w-5 h-5" /></span>
            <div className="space-y-1">
              <h2 className="font-display font-semibold text-base">Shipment</h2>
              <p className="text-velvet-muted">Courier: <span className="font-semibold text-velvet-ink">{lg.courierName || 'Pending'}</span></p>
              <p className="text-velvet-muted">AWB: <span className="font-semibold text-velvet-ink">{lg.awb || 'Being assigned'}</span></p>
              {lg.status && <p className="text-velvet-muted">Status: <span className="font-semibold text-velvet-ink">{LOGISTICS_LABEL[lg.status] || lg.status}</span></p>}
              {lg.deliveredAt && <p className="text-velvet-muted">Delivered on {formatDate(lg.deliveredAt)}</p>}
            </div>
          </div>
        ) : null}

        <div className="bg-white border border-velvet-line rounded-3xl p-6 sm:p-8 shadow-card space-y-8 divide-y divide-velvet-line">
          <div>
            <h2 className="font-display font-semibold text-base sm:text-lg mb-4">Purchased pieces</h2>
            <ul className="space-y-4">
              {o.items.map((it) => (
                <li key={it._id || `${it.productId}-${it.variantId}`} className="flex items-center gap-4">
                  <Link to={`/products/${it.slug || it.productId}`} className="w-16 h-16 rounded-xl overflow-hidden bg-velvet-lavender border border-velvet-line shrink-0"><img src={it.image || '/logo/215344079_padded_logo.png'} alt="" className="w-full h-full object-cover" /></Link>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-semibold text-sm">{it.title}</h3>
                    {it.variantLabel && <p className="text-xs text-velvet-muted">{it.variantLabel}</p>}
                    {it.personalization?.lines?.length > 0 && <p className="text-xs text-velvet-purple">Engraving: “{it.personalization.lines.join(' • ')}”</p>}
                    <p className="text-xs text-velvet-muted">Qty {it.qty} × {formatPrice(it.price + (it.personalizationFee || 0))}</p>
                  </div>
                  <div className="text-sm font-semibold">{formatPrice((it.price + (it.personalizationFee || 0)) * it.qty)}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
            <div>
              <h2 className="font-display font-semibold text-base mb-3">Shipping destination</h2>
              <div className="space-y-1 text-velvet-muted leading-relaxed">
                <p className="font-semibold text-velvet-ink">{o.shippingAddress?.name}</p><p>{o.shippingAddress?.phone}</p><p>{o.shippingAddress?.street}</p>
                <p>{o.shippingAddress?.city}, {o.shippingAddress?.state} {o.shippingAddress?.pincode}</p><p>{o.shippingAddress?.country || 'India'}</p>
              </div>
            </div>
            <div>
              <h2 className="font-display font-semibold text-base mb-3">Payment</h2>
              <div className="space-y-1.5 text-velvet-muted">
                <p>Status: <span className="font-semibold text-velvet-ink">{PAYMENT_LABEL[o.payment?.status] || o.payment?.status}</span></p>
                <p>Method: <span className="font-semibold uppercase text-velvet-ink">{o.payment?.method || 'PayU'}</span></p>
                {o.payment?.paidAt && <p>Paid on {formatDate(o.payment.paidAt)}</p>}
                {REFUND_LABEL[o.refundStatus] && <p>Refund: <span className="font-semibold text-velvet-ink">{REFUND_LABEL[o.refundStatus]}</span></p>}
              </div>
              {o.payment?.status === 'paid' && (
                <button onClick={invoice} disabled={downloading} className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-velvet-lavender hover:bg-velvet-lavender-deep text-velvet-purple text-xs font-semibold rounded-lg disabled:opacity-50">
                  <FileText className="w-4 h-4" /><span>{downloading ? 'Downloading…' : 'Download invoice (PDF)'}</span>
                </button>
              )}
              {invoiceError && <p role="alert" className="mt-2 text-xs text-red-600">{invoiceError}</p>}
            </div>
          </div>

          <div className="pt-6">
            <h2 className="font-display font-semibold text-base mb-4">Financial breakdown</h2>
            <dl className="space-y-2 text-xs max-w-md">
              <div className="flex justify-between text-velvet-muted"><dt>Subtotal</dt><dd className="font-semibold text-velvet-ink">{formatPrice(o.subtotal)}</dd></div>
              {o.discount > 0 && <div className="flex justify-between text-emerald-700 font-semibold"><dt>Discount{o.discountCode ? ` (${o.discountCode})` : ''}</dt><dd>−{formatPrice(o.discount)}</dd></div>}
              <div className="flex justify-between text-velvet-muted"><dt>Tax</dt><dd className="font-semibold text-velvet-ink">{formatPrice(o.tax)}</dd></div>
              <div className="flex justify-between text-velvet-muted"><dt>Shipping</dt><dd>{o.shippingCost > 0 ? formatPrice(o.shippingCost) : 'Free'}</dd></div>
              <div className="border-t border-velvet-line pt-3 flex justify-between items-baseline"><dt className="font-display font-semibold text-base">Grand total</dt><dd className="font-display text-xl font-bold text-velvet-purple">{formatPrice(o.amount)}</dd></div>
            </dl>
          </div>

          {canCancel(o) && (
            <div className="pt-6">
              {!showCancelForm ? (
                <button onClick={() => setShowCancelForm(true)} className="px-5 py-2.5 border border-red-300 text-red-600 hover:bg-red-50 rounded-lg text-xs font-semibold uppercase tracking-wider">Cancel order</button>
              ) : (
                <div className="space-y-3 max-w-lg bg-red-50/50 p-5 rounded-2xl border border-red-200">
                  <h3 className="font-semibold text-sm text-red-900">Cancel this order?</h3>
                  <textarea rows={3} value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} className="w-full p-3 border border-red-200 rounded-lg text-base sm:text-xs bg-white focus:outline-none focus:ring-1 focus:ring-red-400" placeholder="Reason (optional)" />
                  {o.payment?.status === 'paid' && <p className="text-[11px] text-red-800">Since this order is paid, a refund request is created automatically.</p>}
                  <div className="flex gap-2">
                    <button onClick={() => setShowConfirm(true)} disabled={isLoading} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold uppercase tracking-wider disabled:opacity-50">{isLoading ? 'Cancelling…' : 'Confirm cancellation'}</button>
                    <button onClick={() => { setShowCancelForm(false); setCancelReason(''); }} className="px-4 py-2 border border-velvet-line text-velvet-muted rounded-lg text-xs">Keep order</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {o.status === 'cancelled' && (
            <div className="pt-6 text-xs text-red-800 bg-red-50 p-4 rounded-xl border border-red-200">
              <span className="font-semibold block mb-0.5">Order cancelled{o.cancelledBy === 'system' ? ' (payment not completed)' : ''}</span>
              {o.cancellationReason && <p>Reason: {o.cancellationReason}</p>}
              {o.cancelledAt && <p>Cancelled on {formatDate(o.cancelledAt)}</p>}
              {o.refundStatus === 'requested' && <p className="mt-1">Your refund will be processed within 5–7 business days.</p>}
            </div>
          )}

          {o.status === 'delivered' && (
            <div className="pt-6">
              {o.returnRequest?.requested ? (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-1">
                  <h3 className="font-semibold text-sm">{RETURN_LABEL[o.returnRequest.status] || 'Return requested'}</h3>
                  <p>Reason: {o.returnRequest.reason}</p>
                  {o.returnRequest.adminNotes && <p>Note from us: {o.returnRequest.adminNotes}</p>}
                  {o.returnRequest.returnAwb && <p>Return AWB: {o.returnRequest.returnAwb}{o.returnRequest.returnCourier ? ` (${o.returnRequest.returnCourier})` : ''}</p>}
                </div>
              ) : canReturn(o, RETURN_DAYS) ? (
                !showReturnForm ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-xs text-velvet-muted">Need a return? Eligible within {RETURN_DAYS} days of delivery.</p>
                    <button onClick={() => setShowReturnForm(true)} className="px-5 py-2.5 bg-velvet-plum hover:bg-velvet-ink text-white rounded-lg text-xs font-semibold uppercase tracking-wider shrink-0">Request return</button>
                  </div>
                ) : (
                  <div className="space-y-3 max-w-lg bg-velvet-lavender/30 p-5 rounded-2xl border border-velvet-line">
                    <h3 className="font-semibold text-sm">Request return</h3>
                    {(retErr || returnError) && <p role="alert" className="text-xs text-red-600">{retErr || returnError}</p>}
                    <textarea rows={3} value={returnReason} onChange={(e) => setReturnReason(e.target.value)} className="w-full p-3 border border-velvet-line rounded-lg text-base sm:text-xs bg-white focus:outline-none focus:border-velvet-purple" placeholder="Describe the reason for your return…" />
                    <div className="flex gap-2">
                      <button onClick={submitReturn} disabled={returnLoading} className="px-4 py-2 bg-velvet-purple hover:bg-velvet-purple-dark text-white rounded-lg text-xs font-semibold uppercase disabled:opacity-50">{returnLoading ? 'Submitting…' : 'Submit request'}</button>
                      <button onClick={() => { setShowReturnForm(false); setReturnReason(''); }} className="px-4 py-2 border border-velvet-line text-velvet-muted rounded-lg text-xs">Cancel</button>
                    </div>
                  </div>
                )
              ) : (
                <p className="text-xs text-velvet-muted">{lg?.deliveredAt ? 'The return window has closed for this order.' : 'Returns are unavailable for this order. Please contact us.'}</p>
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal isOpen={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={confirmCancellation} title="Cancel order?" message="This can’t be undone." confirmText="Yes, cancel order" cancelText="Keep order" type="danger" />
    </div>
  );
}
