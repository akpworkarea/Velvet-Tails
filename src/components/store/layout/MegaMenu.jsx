// src/components/store/layout/MegaMenu.jsx – built from GET /api/catalog/menu (+ collections + menu_promo banner)
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import useMenu, { isExternal } from '@/hooks/useMenu';
import { recipes } from '@/theme/recipes';
import { cn } from '@/utils/cn';

const headingCls =
  'text-sm font-display font-semibold uppercase tracking-wider text-velvet-plum pb-2.5 mb-3 border-b-2 border-velvet-plum';

export default function MegaMenu({ isOpen, onClose, onMouseEnter, onMouseLeave }) {
  const { petTypes, collections, promo } = useMenu();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  const cols = Math.min(4, petTypes.length + 1 + (promo ? 1 : 0));

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave || onClose}
      className="absolute top-full left-0 w-full bg-white border-b-3 border-velvet-plum shadow-sticker-lg z-40 animate-fadeIn"
    >
      <div className={cn(recipes.container, 'py-8')}>
        <div
          className={cn(
            'grid gap-8',
            cols >= 4 ? 'grid-cols-4' : cols === 3 ? 'grid-cols-3' : 'grid-cols-2'
          )}
        >
          {petTypes.map((pet) => (
            <div key={pet.id}>
              <h3 className={headingCls}>
                <Link to={`/${pet.slug}`} onClick={onClose} className="hover:text-velvet-purple">
                  {pet.name}
                </Link>
              </h3>
              <ul className="space-y-2 text-xs">
                {pet.categories.map((c) => (
                  <li key={c.id}>
                    <Link
                      to={`/${pet.slug}/${c.slug}`}
                      onClick={onClose}
                      className="text-velvet-ink font-bold hover:text-velvet-purple transition-colors block py-0.5"
                    >
                      {c.name}
                    </Link>
                    {c.children?.length > 0 && (
                      <ul className="pl-3 border-l-2 border-velvet-plum/30 mt-1 mb-1.5 space-y-1">
                        {c.children.slice(0, 5).map((s) => (
                          <li key={s.id}>
                            <Link
                              to={`/${pet.slug}/${s.slug}`}
                              onClick={onClose}
                              className="text-velvet-muted hover:text-velvet-purple block py-0.5 font-semibold"
                            >
                              {s.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className={headingCls}>Collections</h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link
                  to="/shop?badge=new"
                  onClick={onClose}
                  className="flex items-center gap-2 text-velvet-ink hover:text-velvet-purple font-bold"
                >
                  <span>New Arrivals</span>
                  <span className="px-2 py-0.5 text-xs font-extrabold rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum">
                    NEW
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?badge=bestseller"
                  onClick={onClose}
                  className="text-velvet-ink hover:text-velvet-purple font-bold"
                >
                  Bestsellers
                </Link>
              </li>
              {collections.map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/collections/${c.slug}`}
                    onClick={onClose}
                    className="flex items-center gap-2 text-velvet-ink hover:text-velvet-purple font-bold"
                  >
                    <span>{c.name}</span>
                    {c.badgeLabel && (
                      <span className="px-2 py-0.5 text-xs font-extrabold rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum">
                        {c.badgeLabel}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {promo && (
            <div className="bg-velvet-lavender rounded-card p-5 border-3 border-velvet-plum shadow-sticker-sm flex flex-col justify-between overflow-hidden">
              <div>
                {promo.eyebrow && (
                  <span className={recipes.eyebrow}>{promo.eyebrow}</span>
                )}
                <h4 className="text-xl font-display font-semibold text-velvet-plum mt-1.5 mb-1">
                  {promo.title}
                </h4>
                {promo.subtitle && (
                  <p className="font-display font-medium text-velvet-purple text-base mb-2">
                    {promo.subtitle}
                  </p>
                )}
                {promo.body && (
                  <p className="text-xs text-velvet-muted leading-relaxed">{promo.body}</p>
                )}
                {promo.image?.url && (
                  <img
                    src={promo.image.url}
                    alt={promo.imageAlt || ''}
                    className="mt-3 rounded-2xl border-2 border-velvet-plum w-full h-24 object-cover"
                    loading="lazy"
                  />
                )}
              </div>
              {promo.ctaUrl && (
                isExternal(promo.ctaUrl) ? (
                  <a
                    href={promo.ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-velvet-purple mt-4 hover:underline"
                  >
                    {promo.ctaLabel || 'Explore'} <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <Link
                    to={promo.ctaUrl}
                    onClick={onClose}
                    className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-velvet-purple hover:underline mt-4"
                  >
                    {promo.ctaLabel || 'Explore'} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
