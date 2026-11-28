// Mobile and tablet navigation drawer with wishlist, account, and category tree; props: { isOpen, onClose }.
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { X, ChevronDown, ChevronUp } from 'lucide-react';
import useMenu from '@/hooks/useMenu';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const Chev = ({ on }) => (on ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />);
const itemCls = cn(
  'flex items-center min-h-[44px] py-2.5 px-4 rounded-full font-extrabold text-xs uppercase tracking-wider text-velvet-plum hover:bg-white border-2 border-transparent hover:border-velvet-plum transition-colors',
  recipes.focusRing
);

export default function MobileDrawer({ isOpen, onClose }) {
  const { petTypes, collections } = useMenu();
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const [open, setOpen] = useState({});
  const toggle = (k) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  useEffect(() => {
    if (!isOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="fixed inset-0 bg-velvet-plum/60 animate-fadeIn" onClick={onClose} />
      <div className="relative w-4/5 max-w-sm bg-velvet-page border-r-3 border-velvet-plum h-full shadow-sticker-lg flex flex-col z-10 overflow-y-auto font-body pb-[env(safe-area-inset-bottom)]">
        <div className="p-4 border-b-3 border-velvet-plum flex items-center justify-between bg-white">
          <span className="font-display font-semibold text-xl text-velvet-purple">Menu</span>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              'w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border-2 border-velvet-plum text-velvet-plum hover:bg-velvet-lavender',
              recipes.focusRing
            )}
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-4 space-y-1.5 text-sm">
          <Link to="/" onClick={onClose} className={itemCls}>HOME</Link>
          <Link to="/shop" onClick={onClose} className={itemCls}>SHOP ALL</Link>

          {petTypes.map((pet) => (
            <div key={pet.id}>
              <button
                type="button"
                onClick={() => toggle(pet.id)}
                aria-expanded={!!open[pet.id]}
                className={cn('w-full justify-between', itemCls)}
              >
                <span>{pet.name}</span>
                <Chev on={open[pet.id]} />
              </button>
              {open[pet.id] && (
                <div className="pl-4 py-1.5 space-y-1.5 border-l-3 border-velvet-plum/30 ml-4">
                  <Link
                    to={`/${pet.slug}`}
                    onClick={onClose}
                    className="block text-xs font-extrabold text-velvet-purple py-1.5"
                  >
                    Shop all {pet.name} →
                  </Link>
                  {pet.categories.map((c) => (
                    <div key={c.id}>
                      <Link
                        to={`/${pet.slug}/${c.slug}`}
                        onClick={onClose}
                        className="block text-xs font-bold text-velvet-plum py-1"
                      >
                        {c.name}
                      </Link>
                      {c.children?.map((s) => (
                        <Link
                          key={s.id}
                          to={`/${pet.slug}/${s.slug}`}
                          onClick={onClose}
                          className="block pl-3 text-xs text-velvet-muted hover:text-velvet-purple py-1"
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
              className={cn('w-full justify-between', itemCls)}
            >
              <span>COLLECTIONS</span>
              <Chev on={open.col} />
            </button>
            {open.col && (
              <div className="pl-4 py-1.5 space-y-1.5 border-l-3 border-velvet-plum/30 ml-4 text-xs font-bold">
                <Link to="/shop?badge=new" onClick={onClose} className="block py-1 text-velvet-plum">New Arrivals</Link>
                <Link to="/shop?badge=bestseller" onClick={onClose} className="block py-1 text-velvet-plum">Bestsellers</Link>
                {collections.map((c) => (
                  <Link key={c.id} to={`/collections/${c.slug}`} onClick={onClose} className="block py-1 text-velvet-plum">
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

        <div className="mt-auto p-4 border-t-3 border-velvet-plum bg-white space-y-2 text-sm">
          <Link to="/account/wishlist" onClick={onClose} className={itemCls}>Wishlist</Link>
          {isAuthenticated ? (
            <>
              <p className="px-4 text-xs text-velvet-muted">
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
                'block text-center py-3 min-h-[48px] rounded-full bg-velvet-purple hover:bg-velvet-purple-dark text-white border-3 border-velvet-plum shadow-sticker-sm text-xs font-extrabold uppercase tracking-wider',
                recipes.focusRing
              )}
            >
              Sign in / Register
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
