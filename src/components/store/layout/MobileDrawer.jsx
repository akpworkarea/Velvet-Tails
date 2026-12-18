// Mobile and tablet navigation drawer (below xl) with 200ms slide-in, category accordions, wishlist, and account actions; props: { isOpen, onClose }.
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { X, ChevronDown, ChevronUp } from 'lucide-react';
import useMenu from '@/hooks/useMenu';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';
import Overlay from '@/components/store/ui/Overlay';

const Chev = ({ on }) =>
  on ? <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" /> : <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />;

const itemCls = cn(
  'flex items-center min-h-[48px] py-2.5 px-4 rounded-full font-extrabold text-sm uppercase tracking-[0.06em] text-velvet-plum hover:bg-white border-3 border-transparent hover:border-velvet-plum transition-colors',
  recipes.focusRing
);

const activeAccordionCls =
  'bg-velvet-lavender-deep border-3 border-velvet-plum text-velvet-plum shadow-sticker-sm hover:bg-velvet-lavender-deep';

export default function MobileDrawer({ isOpen, onClose }) {
  const { petTypes, collections } = useMenu();
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const [open, setOpen] = useState({});
  const drawerRef = useRef(null);

  const toggle = (k) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  useEffect(() => {
    if (!isOpen) return undefined;
    const el = drawerRef.current;
    if (!el) return undefined;
    const frame = requestAnimationFrame(() => {
      el.dataset.open = 'true';
    });
    return () => {
      cancelAnimationFrame(frame);
      delete el.dataset.open;
    };
  }, [isOpen]);

  return (
    <Overlay
      isOpen={isOpen}
      onClose={onClose}
      placement="left"
      label="Menu"
      className="xl:hidden overflow-hidden"
    >
      <div
        ref={drawerRef}
        className="relative w-[86%] max-w-[360px] bg-velvet-page border-r-3 border-velvet-plum h-full shadow-sticker-lg flex flex-col z-10 overflow-y-auto font-body pb-[env(safe-area-inset-bottom)] -translate-x-full opacity-0 data-[open=true]:translate-x-0 data-[open=true]:opacity-100 transition-[transform,opacity] duration-200 ease-out motion-reduce:translate-x-0 motion-reduce:transition-opacity"
      >
        <div className="px-5 py-4 border-b-2 border-dashed border-velvet-plum flex items-center justify-between bg-white">
          <Link to="/" onClick={onClose} className={cn('inline-flex items-center rounded-xl', recipes.focusRing)}>
            <img
              src="/logo/Color logo - no background rect.svg"
              alt="The Velvet Tails"
              width="124"
              height="40"
              className="h-9 w-auto object-contain block"
            />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              'w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border-3 border-velvet-plum text-velvet-plum bg-white hover:bg-velvet-lavender transition-colors',
              recipes.focusRing
            )}
            aria-label="Close menu"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="p-4 space-y-1.5" aria-label="Mobile navigation">
          <Link to="/" onClick={onClose} className={itemCls}>HOME</Link>
          <Link to="/shop" onClick={onClose} className={itemCls}>SHOP ALL</Link>

          {petTypes.map((pet) => (
            <div key={pet.id}>
              <button
                type="button"
                onClick={() => toggle(pet.id)}
                aria-expanded={!!open[pet.id]}
                className={cn('w-full justify-between', itemCls, open[pet.id] && activeAccordionCls)}
              >
                <span className="min-w-0 break-words text-left">{pet.name}</span>
                <Chev on={open[pet.id]} />
              </button>
              {open[pet.id] && (
                <div className="pl-4 py-2 space-y-1 border-l-2 border-dashed border-velvet-plum ml-4 my-1.5">
                  <Link
                    to={`/${pet.slug}`}
                    onClick={onClose}
                    className={cn('block break-words text-xs font-extrabold text-velvet-purple py-1.5 rounded', recipes.focusRing)}
                  >
                    Shop all {pet.name} →
                  </Link>
                  {pet.categories.map((c) => (
                    <div key={c.id}>
                      <Link
                        to={`/${pet.slug}/${c.slug}`}
                        onClick={onClose}
                        className={cn('block break-words text-sm font-bold text-velvet-plum py-1 hover:text-velvet-purple rounded', recipes.focusRing)}
                      >
                        {c.name}
                      </Link>
                      {c.children?.map((s) => (
                        <Link
                          key={s.id}
                          to={`/${pet.slug}/${s.slug}`}
                          onClick={onClose}
                          className={cn('block break-words pl-3 text-xs font-semibold text-velvet-muted hover:text-velvet-purple py-1 rounded', recipes.focusRing)}
                        >
                          {s.name}
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          <div>
            <button
              type="button"
              onClick={() => toggle('col')}
              aria-expanded={!!open.col}
              className={cn('w-full justify-between', itemCls, open.col && activeAccordionCls)}
            >
              <span>COLLECTIONS</span>
              <Chev on={open.col} />
            </button>
            {open.col && (
              <div className="pl-4 py-2 space-y-1 border-l-2 border-dashed border-velvet-plum ml-4 my-1.5 text-sm font-bold">
                <Link to="/shop?badge=new" onClick={onClose} className={cn('block py-1 text-velvet-plum hover:text-velvet-purple rounded', recipes.focusRing)}>
                  New Arrivals
                </Link>
                <Link to="/shop?badge=bestseller" onClick={onClose} className={cn('block py-1 text-velvet-plum hover:text-velvet-purple rounded', recipes.focusRing)}>
                  Bestsellers
                </Link>
                {collections.map((c) => (
                  <Link
                    key={c.id}
                    to={`/collections/${c.slug}`}
                    onClick={onClose}
                    className={cn('block break-words py-1 text-velvet-plum hover:text-velvet-purple rounded', recipes.focusRing)}
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link to="/our-story" onClick={onClose} className={itemCls}>OUR STORY</Link>
          <Link to="/track-order" onClick={onClose} className={itemCls}>TRACK ORDER</Link>
          <Link to="/contact" onClick={onClose} className={itemCls}>CONTACT</Link>
        </nav>

        <div className="mt-auto p-4 border-t-2 border-dashed border-velvet-plum bg-white space-y-2">
          <Link to="/account/wishlist" onClick={onClose} className={itemCls}>
            Wishlist
          </Link>
          {isAuthenticated ? (
            <>
              <p className="px-4 text-xs text-velvet-muted break-words">
                Signed in as <span className="font-extrabold text-velvet-plum">{user?.name}</span>
              </p>
              <Link to="/account" onClick={onClose} className={itemCls}>My account</Link>
              <Link to="/account/orders" onClick={onClose} className={itemCls}>My orders</Link>
              {user?.role === 'admin' && (
                <Link to="/admin" onClick={onClose} className={cn(itemCls, 'text-velvet-purple')}>
                  Admin panel
                </Link>
              )}
            </>
          ) : (
            <Link
              to="/login"
              onClick={onClose}
              className={cn(
                'flex items-center justify-center w-full text-center py-3 px-6 min-h-[48px] rounded-full bg-velvet-purple hover:bg-velvet-purple-dark text-white border-3 border-velvet-plum shadow-sticker-sm text-sm font-extrabold uppercase tracking-wider',
                recipes.stickerInteractive,
                recipes.focusRing
              )}
            >
              Sign in / Register
            </Link>
          )}
        </div>
      </div>
    </Overlay>
  );
}
