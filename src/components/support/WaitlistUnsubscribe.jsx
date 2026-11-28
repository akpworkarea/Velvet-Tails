// /waitlist/unsubscribe?id=&token=  → POST /api/waitlist/unsubscribe (guide §6.12)
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api, { errMsg } from '@/services/api';
import StatusScreen from '@/components/store/ui/StatusScreen';

export default function WaitlistUnsubscribe() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const id = params.get('id');
  const token = params.get('token');
  const [state, setState] = useState(id && token ? { status: 'busy', message: '' } : { status: 'error', message: 'This link is not valid.' });
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (!id || !token) return;
    api.post('/waitlist/unsubscribe', { id, token })
      .then(({ data }) => setState({ status: 'ok', message: data.message }))
      .catch((e) => setState({ status: 'error', message: errMsg(e) }));
  }, [id, token]);

  if (state.status === 'busy') return <StatusScreen tone="pending" title="Updating your preferences" message="One moment…" />;
  return <StatusScreen tone={state.status === 'ok' ? 'success' : 'error'} title={state.status === 'ok' ? 'You’re unsubscribed' : 'Link not valid'} message={state.message} actions={[{ label: 'Continue shopping', onClick: () => navigate('/shop') }]} />;
}
