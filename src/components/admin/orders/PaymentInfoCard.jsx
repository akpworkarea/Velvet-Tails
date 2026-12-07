// Payment, cancellation metadata, and paid invoice outline download card; props: { order, onDownloadInvoice, downloadingInvoice = false }.
import React from 'react';
import { Download } from 'lucide-react';
import Card from '../ui/Card';
import Btn from '../ui/Btn';
import KeyValueRow from './KeyValueRow';
import { formatDate } from '@/utils/formatters';

export default function PaymentInfoCard({
  order,
  onDownloadInvoice,
  downloadingInvoice = false,
}) {
  return (
    <Card className="p-5">
      <h2 className="font-display font-semibold text-[17px] text-velvet-plum mb-3">
        Additional Information
      </h2>

      <dl className="divide-y divide-velvet-line">
        <KeyValueRow
          label="Payment Method"
          value={order.payment?.method ? order.payment.method.toUpperCase() : '—'}
        />
        <KeyValueRow
          label="Payment Status"
          value={<span className="capitalize">{order.payment?.status || '—'}</span>}
        />

        {order.status === 'cancelled' && (
          <>
            <KeyValueRow label="Cancelled By" value={order.cancelledBy} />
            {order.cancellationReason && (
              <KeyValueRow label="Reason" value={order.cancellationReason} />
            )}
            {order.cancelledAt && (
              <KeyValueRow label="Cancelled On" value={formatDate(order.cancelledAt)} />
            )}
          </>
        )}
      </dl>

      {order.payment?.status === 'paid' && (
        <div className="mt-4 pt-4 border-t border-velvet-line">
          <Btn
            variant="outline"
            onClick={onDownloadInvoice}
            busy={downloadingInvoice}
            className="w-full sm:w-auto"
          >
            {!downloadingInvoice && <Download className="w-4 h-4" aria-hidden="true" />}
            {downloadingInvoice ? 'Downloading...' : 'Download Invoice'}
          </Btn>
        </div>
      )}
    </Card>
  );
}
