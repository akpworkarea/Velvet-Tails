// /:petSlug/:categorySlug – Category and subcategory browse page in Tag Shop style.
import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import usePageTitle from '@/hooks/usePageTitle';
import useFetch from '@/hooks/useFetch';
import { getCategory } from '@/services/catalogApi';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

import CatalogListing from '../catalog/CatalogListing';
import Container from '../sections/Container';
import Breadcrumbs from '../ui/Breadcrumbs';
import PageBanner from '../ui/PageBanner';
import NewsletterStrip from '../ui/NewsletterStrip';
import StatusScreen from '../ui/StatusScreen';
import Reveal from '../ui/Reveal';

export default function CategoryPage() {
  const { petSlug, categorySlug } = useParams();
  const { data, loading, error } = useFetch(
    () => getCategory(petSlug, categorySlug),
    `${petSlug}/${categorySlug}`,
    { keepPrevious: false }
  );
  usePageTitle(data?.category?.name || 'Shop');

  if (error && !data) {
    return (
      <StatusScreen
        tone="error"
        title="We couldn’t find that page"
        message={error}
        actions={[
          { label: 'Browse all products', to: '/shop' },
          { label: 'Back home', to: '/', variant: 'secondary' },
        ]}
      />
    );
  }

  const cat = data?.category;
  const sub = !!cat?.isSubcategory;
  const locked = sub
    ? { pet: petSlug, subcategory: categorySlug }
    : { pet: petSlug, category: categorySlug };

  const breadcrumbs = [
    { label: 'Home', to: '/' },
    ...(data?.breadcrumb || []).map((b, i, arr) => ({
      label: b.label,
      to:
        i === arr.length - 1
          ? undefined
          : b.type === 'pet'
            ? `/${b.pet}`
            : `/${b.pet}/${b.category}`,
    })),
  ];

  return (
    <div className="space-y-14 md:space-y-[72px] lg:space-y-[88px] py-4 md:py-6 font-body text-velvet-ink text-base md:text-[17px] leading-[1.6] overflow-x-clip">
      <Container>
        <Breadcrumbs items={breadcrumbs} />

        <PageBanner
          eyebrow={data?.pet?.name || 'The Velvet Tails'}
          title={cat?.name || ''}
          description={cat?.description}
          count={cat?.productCount}
          image={cat?.image?.url}
          imageAlt={cat?.name || ''}
          loading={loading && !cat}
        />

        {data?.children?.length > 0 && (
          <nav
            aria-label="Subcategories"
            className="flex items-center gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 pt-6 pb-2 md:mx-0 md:px-0 md:pb-0 md:flex-wrap"
          >
            {data.children.map((c) => (
              <Link
                key={c.id}
                to={`/${petSlug}/${c.slug}`}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-white border-3 border-velvet-plum shadow-sticker-sm text-xs font-extrabold uppercase tracking-wider text-velvet-plum hover:bg-velvet-golden transition-colors whitespace-nowrap shrink-0 max-w-full',
                  recipes.stickerInteractive,
                  recipes.focusRing
                )}
              >
                <span className="truncate">{c.name}</span>
                <span className="text-xs font-semibold text-velvet-muted">({c.productCount})</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            ))}
          </nav>
        )}

        {cat?.parent && (
          <div className="pt-5">
            <Link
              to={`/${petSlug}/${cat.parent.slug}`}
              className={cn(
                'inline-flex items-center min-h-[44px] text-sm font-extrabold text-velvet-purple underline underline-offset-4 decoration-2 hover:text-velvet-plum transition-colors rounded px-1',
                recipes.focusRing
              )}
            >
              ← All {cat.parent.name}
            </Link>
          </div>
        )}
      </Container>

      <Container>
        <CatalogListing key={`${petSlug}/${categorySlug}`} locked={locked} />
      </Container>

      <Reveal>
        <NewsletterStrip />
      </Reveal>
    </div>
  );
}
