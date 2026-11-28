import { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { initiatePayment, clearError } from '@/features/paymentsSlice.js';

import StatusScreen from '@/components/store/ui/StatusScreen';

export default function PaymentPage() {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { paymentData, error } = useSelector((state) => state.payments);
  const formRef = useRef(null);

  // Start the payment as soon as the page opens
  useEffect(() => {
    dispatch(initiatePayment(orderId));
  }, [dispatch, orderId]);

  // Hand over to the PayU gateway once its signed form data is ready
  useEffect(() => {
    if (paymentData && formRef.current) formRef.current.submit();
  }, [paymentData]);

  if (error) {
    return (
      <StatusScreen
        tone="error"
        title="Payment couldn’t start"
        message={error}
        actions={[
          {
            label: 'Retry payment',
            onClick: () => {
              dispatch(clearError());
              dispatch(initiatePayment(orderId));
            },
          },
          { label: 'View my orders', onClick: () => navigate('/orders'), variant: 'secondary' },
        ]}
      >
        <p className="text-xs text-velvet-muted">Your order is saved. You won’t be charged unless the payment completes.</p>
      </StatusScreen>
    );
  }

  return (
    <>
      <StatusScreen
        tone="pending"
        eyebrow="Secure checkout"
        title="Redirecting to payment"
        message="Please wait while we take you to the secure payment gateway."
      >
        <p className="text-xs text-velvet-muted">Please don’t close this window or press the back button.</p>
      </StatusScreen>

      {/* Hidden PayU form, auto-submitted above */}
      {paymentData && (
        <form ref={formRef} method="POST" action={paymentData.payuUrl} style={{ display: 'none' }}>
          {/* send EVERY field exactly as returned (the hash covers them); payuUrl is the action, not a field */}
          {Object.entries(paymentData).filter(([k]) => k !== 'payuUrl').map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value ?? ''} />
          ))}
        </form>
      )}
    </>
  );
}
