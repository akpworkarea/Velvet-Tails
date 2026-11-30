// Payment confirmation polling and redirect status screen; no props.
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { checkPaymentStatus } from '@/features/paymentsSlice.js';
import { fetchCart } from '@/features/cartSlice.js';

import StatusScreen from '@/components/store/ui/StatusScreen';

const POLL_MS = 2000;
const GIVE_UP_MS = 30000;
const REDIRECT_SECONDS = 5;

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [state, setState] = useState('verifying'); // verifying | paid | delayed
  const [countdown, setCountdown] = useState(REDIRECT_SECONDS);

  const orderId = searchParams.get('udf1') || searchParams.get('orderId');

  // Ask the server whether the payment really went through (never assume)
  useEffect(() => {
    if (!orderId) {
      navigate('/account/orders');
      return undefined;
    }

    let finished = false;
    let interval;
    let giveUp;
    const finish = (next) => {
      finished = true;
      clearInterval(interval);
      clearTimeout(giveUp);
      if (next) setState(next);
    };

    const poll = async () => {
      if (finished) return;
      try {
        const result = await dispatch(checkPaymentStatus(orderId)).unwrap();
        const status = result?.payment?.status;
        if (finished) return;
        if (status === 'paid') {
          dispatch(fetchCart()); // the server removed the bought lines + promo
          finish('paid');
        }
        else if (status === 'failed') {
          finish();
          navigate(`/payment/failure?orderId=${orderId}&error_Message=${encodeURIComponent('Your payment could not be completed.')}`, { replace: true });
        }
      } catch {
        /* keep polling until we give up */
      }
    };

    poll();
    interval = setInterval(poll, POLL_MS);
    giveUp = setTimeout(() => finish('delayed'), GIVE_UP_MS);
    return () => finish();
  }, [orderId, dispatch, navigate]);

  // Only a verified payment auto-redirects to the order
  useEffect(() => {
    if (state !== 'paid') return undefined;
    if (countdown === 0) {
      navigate(`/account/orders/${orderId}`);
      return undefined;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [state, countdown, navigate, orderId]);

  const actions = [
    { label: 'View order details', onClick: () => navigate(`/account/orders/${orderId}`) },
    { label: 'View all orders', onClick: () => navigate('/account/orders'), variant: 'secondary' },
  ];

  if (state === 'paid') {
    return (
      <StatusScreen
        tone="success"
        eyebrow="Thank you"
        title="Payment successful"
        message="Your payment is confirmed and your order is being prepared."
        actions={actions}
      >
        <p className="bg-velvet-lavender border-2 border-dashed border-velvet-plum rounded-2xl p-3.5 text-sm text-velvet-plum leading-relaxed">
          Taking you to your order in <span className="font-display font-bold text-velvet-purple tabular-nums">{countdown}</span>s…
        </p>
      </StatusScreen>
    );
  }

  if (state === 'delayed') {
    return (
      <StatusScreen
        tone="info"
        title="Still confirming your payment"
        message="Your bank hasn’t confirmed the payment yet. This can take a few minutes. You’ll see the order in My Orders as soon as it’s confirmed, so please don’t pay again."
        actions={actions}
      />
    );
  }

  return (
    <StatusScreen
      tone="pending"
      title="Confirming your payment"
      message="Hold on while we confirm your payment with the bank…"
    />
  );
}
