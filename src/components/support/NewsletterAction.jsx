// /newsletter/confirm and /newsletter/unsubscribe (links from our emails).
// The visitor must press the button, so email link scanners cannot act for them.
import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api, { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import StatusScreen from '@/components/store/ui/StatusScreen';

const COPY = {
  confirm: {
    title: 'Confirm your subscription', ask: 'Press the button to join our newsletter.', button: 'Confirm',
    done: 'You’re subscribed!', doneText: 'Welcome to the Velvet Tails family.',
  },
  unsubscribe: {
    title: 'Unsubscribe', ask: 'Stop receiving our newsletter?', button: 'Unsubscribe',
    done: 'You’ve been unsubscribed', doneText: 'You won’t receive our newsletter any more.',
  },
};

export default function NewsletterAction({ action }) {
  const copy = COPY[action];
  usePageTitle(copy.title);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const body = Object.fromEntries(params);
  const [state, setState] = useState({ status: 'ask', message: '' });
  const shop = { label: 'Continue shopping', onClick: () => navigate('/shop') };

  const run = async () => {
    setState({ status: 'busy', message: '' });
    try {
      const { data } = await api.post(`/newsletter/${action}`, body);
      setState({ status: 'ok', message: data.already ? 'You’re already subscribed.' : copy.doneText });
    } catch (e) {
      // a rejected link stays rejected; anything else can be retried
      const dead = [400, 410].includes(e.response?.status);
      setState({ status: dead || !body.id ? 'dead' : 'ask', message: errMsg(e, 'Something went wrong. Please try again.') });
    }
  };

  if (!body.id || !body.token) {
    return <StatusScreen tone="error" title="Link not valid" message="This link is not valid." actions={[shop]} />;
  }
  if (state.status === 'busy') return <StatusScreen tone="pending" title={copy.title} message="One moment…" />;
  if (state.status === 'ok') return <StatusScreen tone="success" title={copy.done} message={state.message} actions={[shop]} />;
  if (state.status === 'dead') return <StatusScreen tone="error" title="Link not valid" message={state.message} actions={[shop]} />;
  return (
    <StatusScreen
      title={copy.title}
      message={state.message || copy.ask}
      actions={[{ label: copy.button, onClick: run }, { ...shop, variant: 'ghost' }]}
    />
  );
}
