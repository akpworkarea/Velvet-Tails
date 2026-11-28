// src/components/store/collection/CategoryPage.jsx
// /:petSlug/:categorySlug – works for a category OR a subcategory (guide §6.2).
import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import usePageTitle from '@/hooks/usePageTitle';
import useFetch from '@/hooks/useFetch';
import { getCategory } from '@/services/catalogApi';
import CatalogListing from '../catalog/CatalogListing';
import Container from '../sections/Container';
import NewsletterStrip from '../ui/NewsletterStrip';
import StatusScreen from '../ui/StatusScreen';
import Skeleton from '../ui/Skeleton';

export default function CategoryPage() {
  const { petSlug, categorySlug } = useParams();
  const { data, loading, error } = useFetch(() => getCategory(petSlug, categorySlug), `${petSlug}/${categorySlug}`, { keepPrevious: false });
  usePageTitle(data?.category?.name || 'Shop');

  if (error && !data) {
    return (
      <StatusScreen
        tone="error"
        title="We couldn’t find that page"
        message={error}
        actions={[{ label: 'Browse all products', to: '/shop' }, { label: 'Back home', to: '/', variant: 'secondary' }]}
      />
    );
  }

  const cat = data?.category;
  const sub = !!cat?.isSubcategory;
  const locked = sub ? { pet: petSlug, subcategory: categorySlug } : { pet: petSlug, category: categorySlug };

  return (
    <div className="space-y-10 py-6 font-body text-velvet-ink">
      <Container>
        <nav className="text-xs text-velvet-muted mb-4 flex flex-wrap items-center gap-2" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-velvet-purple">Home</Link>
          {(data?.breadcrumb || []).map((b, i, arr) => {
            const to = b.type === 'pet' ? `/${b.pet}` : `/${b.pet}/${b.category}`;
            return (
              <React.Fragment key={`${b.type}-${i}`}>
                <span>/</span>
                {i === arr.length - 1 ? <span className="text-velvet-ink font-semibold">{b.label}</span> : <Link to={to} className="hover:text-velvet-purple">{b.label}</Link>}
              </React.Fragment>
            );
          })}
        </nav>

        <div className="relative overflow-hidden bg-gradient-to-br from-velvet-lavender/60 via-white to-velvet-cream/60 border border-velvet-line rounded-3xl shadow-card">
          <div className={`grid ${cat?.image?.url ? 'md:grid-cols-2' : ''} items-center`}>
            <div className="p-6 sm:p-12 space-y-4 text-center md:text-left">
              <span className="inline-block px-3.5 py-1 rounded-full bg-white text-[10px] uppercase tracking-widest font-bold text-velvet-golden-dark border border-velvet-line">
                {data?.pet?.name || 'The Velvet Tails'}
              </span>
              {loading && !cat ? (
                <Skeleton className="h-12 w-64" />
              ) : (
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-display text-velvet-ink">{cat?.name}</h1>
              )}
              {cat?.description && <p className="text-xs sm:text-sm text-velvet-muted max-w-xl leading-relaxed mx-auto md:mx-0">{cat.description}</p>}
              {cat && <p className="text-[11px] uppercase tracking-widest text-velvet-muted">{cat.productCount} pieces</p>}
            </div>
            {cat?.image?.url && <img src={cat.image.url} alt={cat.name} className="w-full h-56 md:h-full max-h-[360px] object-cover" />}
          </div>
        </div>

        {data?.children?.length > 0 && (
          <div className="flex flex-wrap gap-2.5 pt-6" aria-label="Subcategories">
            {data.children.map((c) => (
              <Link
                key={c.id}
                to={`/${petSlug}/${c.slug}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-velvet-line text-xs font-semibold text-velvet-ink hover:border-velvet-purple hover:text-velvet-purple transition-colors"
              >
                {c.name}
                <span className="text-[10px] text-velvet-muted">({c.productCount})</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            ))}
          </div>
        )}
        {cat?.parent && (
          <div className="pt-6">
            <Link to={`/${petSlug}/${cat.parent.slug}`} className="text-xs font-bold text-velvet-purple hover:underline">
              ← All {cat.parent.name}
            </Link>
          </div>
        )}
      </Container>

      <Container>
        <CatalogListing key={`${petSlug}/${categorySlug}`} locked={locked} />
      </Container>
      <NewsletterStrip />
    </div>
  );
}
