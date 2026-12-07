// Admin single order details view composing modular Plum Console order cards; props: none.
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import {
  fetchAdminOrderById,
  updateOrderStatus,
  shipOrder,
  clearError,
} from '@/features/adminOrdersSlice.js';
import { statusLabel, NEXT_STATUS } from './ui/orderStyles.js';
import { toast } from '@/utils/toast.js';
import { downloadPdf, blobErrMsg } from '@/services/api.js';
import { Alert, Btn, ConfirmDialog, EmptyState, Spinner } from './ui/kit.jsx';
import OrderHeader from './orders/OrderHeader.jsx';
import StatusUpdatePanel from './orders/StatusUpdatePanel.jsx';
import ShipPanel from './orders/ShipPanel.jsx';
import ShipmentInfoCard from './orders/ShipmentInfoCard.jsx';
import OrderItemsCard from './orders/OrderItemsCard.jsx';
import AddressCard from './orders/AddressCard.jsx';
import PriceBreakdown from './orders/PriceBreakdown.jsx';
import PaymentInfoCard from './orders/PaymentInfoCard.jsx';

export default function AdminOrderDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentOrder, isLoading, error } = useSelector((state) => state.adminOrders);

  const [selectedStatus, setSelectedStatus] = useState('');
  const [showStatusConfirm, setShowStatusConfirm] = useState(false);
  const [showShipModal, setShowShipModal] = useState(false);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);

  useEffect(() => {
    dispatch(fetchAdminOrderById(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (currentOrder) {
      setSelectedStatus(currentOrder.status);
    }
  }, [currentOrder]);

  const handleStatusUpdate = async () => {
    if (selectedStatus === currentOrder.status) {
      setShowStatusConfirm(false);
      return;
    }

    try {
      await dispatch(updateOrderStatus({ orderId: id, status: selectedStatus })).unwrap();
      setShowStatusConfirm(false);
      toast.success(`Order moved to ${statusLabel(selectedStatus)}`);
    } catch (err) {
      setSelectedStatus(currentOrder.status);
      setShowStatusConfirm(false);
      toast.error(typeof err === 'string' ? err : 'Failed to update status');
    }
  };

  const nextStatuses = NEXT_STATUS[currentOrder?.status] || [];

  const canShip = (order) =>
    order.payment.status === 'paid' && order.status === 'processing' && !order.logistics?.awb;

  const handleShipOrder = async () => {
    try {
      await dispatch(shipOrder(id)).unwrap();
      toast.success('Shipment created and the customer has been emailed.');
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Failed to ship order');
    }
  };

  const handleDownloadInvoice = async () => {
    try {
      setDownloadingInvoice(true);
      await downloadPdf(`/admin/orders/${id}/invoice`, `Invoice-${currentOrder.orderNumber}.pdf`);
    } catch (err) {
      toast.error(await blobErrMsg(err));
    } finally {
      setDownloadingInvoice(false);
    }
  };

  if (isLoading && !currentOrder) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Spinner className="py-4" />
        <p className="text-[13px] text-velvet-muted">Loading order details...</p>
      </div>
    );
  }

  if (!currentOrder) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Order Not Found"
        description="The requested order could not be located."
        action={
          <Btn variant="outline" onClick={() => navigate('/admin/orders')}>
            Back to Orders
          </Btn>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <OrderHeader order={currentOrder} onBack={() => navigate('/admin/orders')} />

      {error && (
        <Alert tone="error" onClose={() => dispatch(clearError())}>
          {error}
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
        <div className="lg:col-start-1 space-y-5">
          <StatusUpdatePanel
            currentStatus={currentOrder.status}
            nextStatuses={nextStatuses}
            selectedStatus={selectedStatus}
            onSelectStatus={(next) => {
              setSelectedStatus(next);
              setShowStatusConfirm(true);
            }}
            showConfirm={showStatusConfirm}
            onConfirm={handleStatusUpdate}
            onCancel={() => {
              setSelectedStatus(currentOrder.status);
              setShowStatusConfirm(false);
            }}
            isLoading={isLoading}
          />

          {canShip(currentOrder) && (
            <ShipPanel onShipClick={() => setShowShipModal(true)} isLoading={isLoading} />
          )}

          <ShipmentInfoCard logistics={currentOrder.logistics} />
          <OrderItemsCard items={currentOrder.items} />
        </div>

        <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2 space-y-5">
          <AddressCard address={currentOrder.shippingAddress} />
          <PriceBreakdown order={currentOrder} />
        </div>

        <div className="lg:col-start-1">
          <PaymentInfoCard
            order={currentOrder}
            onDownloadInvoice={handleDownloadInvoice}
            downloadingInvoice={downloadingInvoice}
          />
        </div>
      </div>

      <ConfirmDialog
        isOpen={showShipModal}
        onClose={() => setShowShipModal(false)}
        onConfirm={handleShipOrder}
        title="Ship this Order?"
        message="This will create a shipment via Shiprocket and update the order status to 'shipped'. The customer will receive tracking information."
        confirmText="Yes, Ship Order"
        cancelText="Cancel"
        type="primary"
      />
    </div>
  );
}
