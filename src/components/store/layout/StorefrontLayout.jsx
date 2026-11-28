// Storefront page shell wrapping AnnouncementBar, Header, main Outlet, Footer, and Toaster; props: none.
import React from 'react';
import { Outlet } from 'react-router-dom';
import AnnouncementBar from './AnnouncementBar';
import Header from './Header';
import Footer from './Footer';
import Toaster from '@/components/common/Toaster';

export default function StorefrontLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-velvet-page text-velvet-ink font-body selection:bg-velvet-golden selection:text-velvet-plum">
      <AnnouncementBar />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
    </div>
  );
}