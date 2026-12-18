// Desktop Shop mega-menu built from GET /api/catalog/menu (+ collections + menu_promo banner); props: { isOpen, onClose, onMouseEnter, onMouseLeave }.
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import useMenu, { isExternal } from '@/hooks/useMenu';
import { recipes } from '@/theme/recipes';
import { cn } from '@/utils/cn';

const headingCls =
  'font-display font-semibold text-xl text-velvet-plum pb-2.5 mb-3 border-b-2 border-dashed border-velvet-lavender';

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
      className="hidden xl:block absolute top-full left-0 w-full bg-white border-b-3 border-velvet-plum shadow-sticker-lg z-40 motion-safe:animate-fadeIn motion-reduce:animate-none"
    >
      <div className="max-w-7xl mx-auto px-6 xl:px-8 py-8 max-h-[70vh] overflow-y-auto overscroll-contain">
        <div
          className={cn(
            'grid gap-8',
            cols >= 4 ? 'grid-cols-4' : cols === 3 ? 'grid-cols-3' : 'grid-cols-2'
          )}
        >
          {petTypes.map((pet) => (
            <div key={pet.id} className="min-w-0 break-words">
              <h3 className={headingCls}>
                <Link
                  to={`/${pet.slug}`}
                  onClick={onClose}
                  className={cn('hover:text-velvet-purple transition-colors rounded', recipes.focusRing)}
                >
                  {pet.name}
                </Link>
              </h3>
              <ul className="space-y-1">
                {pet.categories.map((c) => (
                  <li key={c.id}>
                    <Link
                      to={`/${pet.slug}/${c.slug}`}
                      onClick={onClose}
                      className={cn(
                        'min-h-[36px] flex items-center text-sm font-bold text-velvet-ink hover:text-velvet-purple transition-colors rounded',
                        recipes.focusRing
                      )}
                    >
                      {c.name}
                    </Link>
                    {c.children?.length > 0 && (
                      <ul className="pl-3.5 border-l-2 border-dashed border-velvet-lavender mt-0.5 mb-2 space-y-0.5">
                        {c.children.slice(0, 5).map((s) => (
                          <li key={s.id}>
                            <Link
                              to={`/${pet.slug}/${s.slug}`}
                              onClick={onClose}
                              className={cn(
                                'block py-1 text-[13px] font-semibold text-velvet-muted hover:text-velvet-purple transition-colors rounded',
                                recipes.focusRing
                              )}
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
            <ul className="space-y-1">
              <li>
                <Link
                  to="/shop?badge=new"
                  onClick={onClose}
                  className={cn(
                    'min-h-[36px] flex items-center gap-2 text-sm font-bold text-velvet-ink hover:text-velvet-purple transition-colors rounded',
                    recipes.focusRing
                  )}
                >
                  <span>New Arrivals</span>
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full bg-velvet-golden border-2 border-velvet-plum shrink-0"
                  />
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?badge=bestseller"
                  onClick={onClose}
                  className={cn(
                    'min-h-[36px] flex items-center text-sm font-bold text-velvet-ink hover:text-velvet-purple transition-colors rounded',
                    recipes.focusRing
                  )}
                >
                  Bestsellers
                </Link>
              </li>
              {collections.map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/collections/${c.slug}`}
                    onClick={onClose}
                    className={cn(
                      'min-h-[36px] flex items-center gap-2 text-sm font-bold text-velvet-ink hover:text-velvet-purple transition-colors rounded',
                      recipes.focusRing
                    )}
                  >
                    <span>{c.name}</span>
                    {c.badgeLabel && (
                      <span className="px-2 py-0.5 text-[11px] leading-none font-extrabold uppercase rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum">
                        {c.badgeLabel}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {promo && (
            <div className="bg-velvet-lavender-deep rounded-3xl p-5 border-3 border-velvet-plum shadow-sticker-sm flex flex-col justify-between overflow-hidden">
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
                  <p className="text-xs text-velvet-ink leading-relaxed">{promo.body}</p>
                )}
                {promo.image?.url && (
                  <img
                    src={promo.image.url}
                    alt={promo.imageAlt || ''}
                    className="mt-3 rounded-2xl border-2 border-velvet-plum w-full h-24 object-cover bg-white"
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
                    className={cn(
                      'min-h-[44px] inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-velvet-purple underline underline-offset-4 hover:text-velvet-plum mt-3 rounded',
                      recipes.focusRing
                    )}
                  >
                    {promo.ctaLabel || 'Explore'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    to={promo.ctaUrl}
                    onClick={onClose}
                    className={cn(
                      'min-h-[44px] inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-velvet-purple underline underline-offset-4 hover:text-velvet-plum mt-3 rounded',
                      recipes.focusRing
                    )}
                  >
                    {promo.ctaLabel || 'Explore'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
