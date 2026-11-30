// /collections/:slug – API-driven collection browse page in Tag Shop style.
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';

import usePageTitle from '@/hooks/usePageTitle';
import CatalogListing from '../catalog/CatalogListing';
import Container from '../sections/Container';
import Breadcrumbs from '../ui/Breadcrumbs';
import PageBanner from '../ui/PageBanner';
import NewsletterStrip from '../ui/NewsletterStrip';
import StatusScreen from '../ui/StatusScreen';
import Reveal from '../ui/Reveal';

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

  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Collections' },
    { label: col?.name || '…' },
  ];

  return (
    <div className="space-y-14 md:space-y-[72px] lg:space-y-[88px] py-4 md:py-6 font-body text-velvet-ink text-base md:text-[17px] leading-[1.6] overflow-x-clip">
      <Container>
        <Breadcrumbs items={breadcrumbs} />

        <PageBanner
          eyebrow={col?.eyebrow}
          badge={col?.badgeLabel}
          title={col?.name || 'Collection'}
          description={col?.description}
          count={col?.productCount}
          image={col?.image?.url}
          imageAlt={col?.name || ''}
        />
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

      <Reveal>
        <NewsletterStrip />
      </Reveal>
    </div>
  );
}
