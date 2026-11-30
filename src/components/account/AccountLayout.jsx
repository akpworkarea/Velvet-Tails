// /account/* shell – sticky Tag Shop sidebar at lg, scrollable pill row below lg
import React from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AccountHeader from './AccountHeader';
import AccountNav from './AccountNav';

export default function AccountLayout() {
  const user = useSelector((s) => s.auth.user);

  return (
    <div className="max-w-container mx-auto px-4 py-6 md:px-6 md:py-8 lg:px-8 lg:py-10 font-body text-velvet-ink">
      <AccountHeader user={user} />

      <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-5 md:gap-6 lg:gap-10 items-start">
        <AccountNav />
        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
