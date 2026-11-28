// src/components/store/collection/ApiCollectionPage.jsx – /collections/:slug (GET /api/collections/:slug)
import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

import usePageTitle from '@/hooks/usePageTitle';
import CatalogListing from '../catalog/CatalogListing';
import Container from '../sections/Container';
import NewsletterStrip from '../ui/NewsletterStrip';
import StatusScreen from '../ui/StatusScreen';

export default function ApiCollectionPage() {
  const { slug } = useParams();
  const [col, setCol] = useState(null);
  const [error, setError] = useState('');
  usePageTitle(col?.name || 'Collection');

  if (error && !col) {
    return (
      <StatusScreen
        tone="error"
        title="Collection not found"
        message="This collection may have ended or moved."
        actions={[{ label: 'Browse all products', to: '/shop' }]}
      />
    );
  }

  return (
    <div className="space-y-10 py-6 font-body text-velvet-ink">
      <Container>
        <nav className="text-xs text-velvet-muted mb-4 flex items-center gap-2" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-velvet-purple">Home</Link>
          <span>/</span>
          <span>Collections</span>
          <span>/</span>
          <span className="text-velvet-ink font-semibold">{col?.name || '…'}</span>
        </nav>

        <div className="relative overflow-hidden bg-gradient-to-br from-velvet-lavender/60 via-white to-velvet-cream/60 border border-velvet-line rounded-3xl shadow-card">
          <div className={`grid ${col?.image?.url ? 'md:grid-cols-2' : ''} items-center`}>
            <div className="p-6 sm:p-12 space-y-4 text-center md:text-left">
              {(col?.eyebrow || col?.badgeLabel) && (
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                  {col.eyebrow && (
                    <span className="px-3.5 py-1 rounded-full bg-white text-[10px] uppercase tracking-widest font-bold text-velvet-golden-dark border border-velvet-line">
                      {col.eyebrow}
                    </span>
                  )}
                  {col.badgeLabel && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-velvet-purple text-white text-[10px] uppercase tracking-widest font-bold">
                      <Sparkles className="w-3 h-3" /> {col.badgeLabel}
                    </span>
                  )}
                </div>
              )}
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-display text-velvet-ink">{col?.name || 'Collection'}</h1>
              {col?.description && <p className="text-xs sm:text-sm text-velvet-muted max-w-xl leading-relaxed mx-auto md:mx-0">{col.description}</p>}
              {col && <p className="text-[11px] uppercase tracking-widest text-velvet-muted">{col.productCount} pieces</p>}
            </div>
            {col?.image?.url && <img src={col.image.url} alt={col.name} className="w-full h-56 md:h-full max-h-[360px] object-cover" />}
          </div>
        </div>
      </Container>

      <Container>
        <CatalogListing
          key={slug}
          collection={slug}
          onResult={(l) => {
            if (l.collection) setCol(l.collection);
            setError(l.error);
          }}
        />
      </Container>
      <NewsletterStrip />
    </div>
  );
}
