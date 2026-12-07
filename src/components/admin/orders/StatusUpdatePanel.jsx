// Status transition select panel or workflow guidance alert for an order; props: { currentStatus, nextStatuses = [], selectedStatus, onSelectStatus, showConfirm, onConfirm, onCancel, isLoading = false }.
import React from 'react';
import Card from '../ui/Card';
import Field from '../ui/Field';
import Btn from '../ui/Btn';
import Alert from '../ui/Alert';
import { inputCls } from '../ui/helpers';
import { statusLabel } from '../ui/orderStyles';

export default function StatusUpdatePanel({
  currentStatus,
  nextStatuses = [],
  selectedStatus,
  onSelectStatus,
  showConfirm,
  onConfirm,
  onCancel,
  isLoading = false,
}) {
  if (nextStatuses.length === 0) {
    if (!['pending', 'processing'].includes(currentStatus)) return null;
    return (
      <Alert tone="warning">
        {currentStatus === 'pending'
          ? 'Pending orders are controlled by the payment gateway. They confirm automatically once PayU reports success.'
          : 'Use “Ship Order” below to create the shipment. It moves the order to Shipped automatically.'}
      </Alert>
    );
  }

  return (
    <Card className="p-5 !bg-velvet-lavender/40">
      <h2 className="font-display font-semibold text-[17px] text-velvet-plum mb-3">
        Update Order Status
      </h2>

      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
        <Field label="New Status" className="flex-1">
          <select
            id="status"
            value={selectedStatus}
            onChange={(e) => onSelectStatus(e.target.value)}
            className={inputCls}
          >
            <option value={currentStatus}>{statusLabel(currentStatus)} (current)</option>
            {nextStatuses.map((st) => (
              <option key={st} value={st}>
                {statusLabel(st)}
              </option>
            ))}
          </select>
        </Field>

        {showConfirm && selectedStatus !== currentStatus && (
          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            <Btn variant="primary" onClick={onConfirm} busy={isLoading}>
              {isLoading ? 'Updating...' : 'Confirm Update'}
            </Btn>
            <Btn variant="outline" onClick={onCancel}>
              Cancel
            </Btn>
          </div>
        )}
      </div>
    </Card>
  );
}
