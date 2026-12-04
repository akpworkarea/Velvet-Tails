// Storefront page shell wrapping skip link, AnnouncementBar, Header, main Outlet, Footer, and Toaster; props: none.
import React from 'react';
import { Outlet } from 'react-router-dom';
import AnnouncementBar from './AnnouncementBar';
import Header from './Header';
import Footer from './Footer';
import Toaster from '@/components/common/Toaster';
import { recipes } from '@/theme/recipes';
import { cn } from '@/utils/cn';

export default function StorefrontLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-velvet-page text-velvet-ink font-body selection:bg-velvet-golden selection:text-velvet-plum">
      <a
        href="#main-content"
        className={cn(
          'sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:px-4 focus:py-2.5 focus:rounded-full focus:bg-velvet-golden focus:text-velvet-plum focus:border-3 focus:border-velvet-plum focus:shadow-sticker-sm focus:font-extrabold focus:text-xs focus:uppercase focus:tracking-wider',
          recipes.focusRing
        )}
      >
        Skip to content
      </a>
      <AnnouncementBar />
      <Header />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
    </div>
  );
}