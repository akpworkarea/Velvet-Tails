// GET /api/auth/verify-email?token=…  → logs the user in automatically (guide §10.2)
import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { verifyEmail } from '@/features/authSlice.js';
import StatusScreen from '@/components/store/ui/StatusScreen';
import ResendVerification from './ResendVerification';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const token = searchParams.get('token');
  const [state, setState] = useState(token ? { status: 'verifying', message: '' } : { status: 'error', message: 'Invalid verification link. No token provided.' });
  const ran = useRef(false); // single-use token: never run twice (StrictMode)

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (!token) return;
    dispatch(verifyEmail(token)).then((res) => {
      if (verifyEmail.fulfilled.match(res)) {
        setState({ status: 'success', message: res.payload.message || 'Your email has been verified.' });
        setTimeout(() => navigate('/', { replace: true }), 1800);
      } else {
        setState({ status: 'error', message: res.payload });
      }
    });
  }, [token, dispatch, navigate]);

  if (state.status === 'verifying') return <StatusScreen tone="pending" title="Verifying your email" message="One moment while we confirm your address…" />;
  if (state.status === 'success') {
    return <StatusScreen tone="success" title="Email verified" message={`${state.message} Taking you to the store…`} actions={[{ label: 'Start shopping', onClick: () => navigate('/') }]} />;
  }
  return (
    <StatusScreen tone="error" title="Verification failed" message={state.message} actions={[{ label: 'Go to sign in', onClick: () => navigate('/login') }]}>
      <ResendVerification />
    </StatusScreen>
  );
}
