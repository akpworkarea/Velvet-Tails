// Presentational 404 screen built on StatusScreen (ready to wire into App.jsx later); props: none.
import React from 'react';
import StatusScreen from '../ui/StatusScreen';

export default function NotFoundPage() {
  return (
    <StatusScreen
      tone="info"
      eyebrow="Error 404"
      title="This page wandered off"
      message="We couldn’t find what you were looking for. It may have moved, or the link might be slightly off."
      actions={[
        { label: 'Back home', to: '/', variant: 'primary' },
        { label: 'Browse the shop', to: '/shop', variant: 'secondary' },
      ]}
    />
  );
}
