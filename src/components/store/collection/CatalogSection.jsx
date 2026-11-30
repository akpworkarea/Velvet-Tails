// "Shop all" catalog block of a collection page with dashed plum divider; props: { id = 'catalog', eyebrow, title, accent, subtitle, locked = {} }.
import React from 'react';
import Container from '../sections/Container';
import SectionHeading from '../ui/SectionHeading';
import CatalogListing from '../catalog/CatalogListing';

export default function CatalogSection({
  id = 'catalog',
  eyebrow,
  title,
  accent,
  subtitle,
  locked = {},
}) {
  return (
    <Container id={id}>
      <div className="border-t-2 border-dashed border-velvet-plum/30 pt-8 md:pt-10">
        <SectionHeading eyebrow={eyebrow} title={title} accent={accent} className="!mb-2" />
        {subtitle && (
          <p className="text-center text-sm text-velvet-muted mb-6">{subtitle}</p>
        )}
      </div>
      <CatalogListing id={`${id}-list`} locked={locked} />
    </Container>
  );
}
