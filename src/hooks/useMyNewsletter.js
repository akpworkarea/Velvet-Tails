// The logged-in user's subscription (account email only). `status` is null while loading or logged out.
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { getMyNewsletter, subscribeMe, unsubscribeMe } from '@/services/catalogApi.js';
import { errMsg } from '@/services/api.js';

export default function useMyNewsletter(enabled = true) {
  const user = useSelector((s) => s.auth.user);
  const [state, setState] = useState({ owner: null, status: null });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const email = user?.email || '';

  useEffect(() => {
    let live = true;
    setError('');
    if (email && enabled) {
      getMyNewsletter()
        .then((d) => live && setState({ owner: email, status: d.status }))
        .catch(() => live && setState({ owner: email, status: 'none' }));
    }
    return () => { live = false; };
  }, [email, enabled]);

  const run = useCallback(async (call, next) => {
    setBusy(true);
    setError('');
    try {
      await call();
      setState({ owner: email, status: next });
    } catch (e) {
      setError(errMsg(e, 'Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  }, [email]);

  return {
    email,
    // never show one account's status to the next one
    status: email && state.owner === email ? state.status : null,
    busy,
    error,
    subscribe: (source) => run(() => subscribeMe(source), 'subscribed'),
    unsubscribe: () => run(unsubscribeMe, 'unsubscribed'),
  };
}
