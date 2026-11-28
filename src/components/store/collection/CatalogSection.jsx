// "Shop all" block of a collection page: heading + the shared server-driven listing.
import React from 'react';
import Container from '../sections/Container';
import SectionHeading from '../ui/SectionHeading';
import CatalogListing from '../catalog/CatalogListing';

export default function CatalogSection({ id = 'catalog', eyebrow, title, accent, subtitle, locked = {} }) {
  return (
    <Container id={id}>
      <SectionHeading eyebrow={eyebrow} title={title} accent={accent} className="!mb-2" />
      {subtitle && <p className="text-center text-xs sm:text-sm text-velvet-muted mb-6">{subtitle}</p>}
      <CatalogListing id={`${id}-list`} locked={locked} />
    </Container>
  );
}
