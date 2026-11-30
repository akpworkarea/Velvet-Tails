// PayU failure status screen; no props.
import { useNavigate, useSearchParams } from 'react-router-dom';
import StatusScreen from '@/components/store/ui/StatusScreen';

// PayU → backend → here. The order is already CANCELLED (stock returned) and the cart is still intact,
// so the right action is "back to cart", never "retry payment" for that order (guide §10.4).
export default function PaymentFailure() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const errorMessage = searchParams.get('error_Message') || 'The payment was unsuccessful.';

  return (
    <StatusScreen
      tone="error"
      title="Payment failed"
      message={errorMessage}
      actions={[
        { label: 'Back to cart & try again', onClick: () => navigate('/cart') },
        { label: 'View my orders', onClick: () => navigate('/account/orders'), variant: 'secondary' },
        { label: 'Continue shopping', onClick: () => navigate('/shop'), variant: 'ghost' },
      ]}
    >
      <p className="text-sm text-velvet-plum bg-velvet-lavender border-2 border-dashed border-velvet-plum rounded-2xl p-3.5 leading-relaxed">
        Your items are still in your cart and no order was kept. If money was deducted, it will be refunded automatically. Contact us if you need help.
      </p>
    </StatusScreen>
  );
}
