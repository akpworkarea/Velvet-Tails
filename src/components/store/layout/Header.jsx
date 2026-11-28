// Sticky Tag Shop storefront header with Fredoka logo, nav chips, and mobile drawer trigger; props: none.
import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  LogOut,
  Package,
  Shield,
  Menu,
  ChevronDown,
  PawPrint,
} from 'lucide-react';
import { selectCartItemCount } from '@/features/cartSlice.js';
import { selectWishlistCount } from '@/features/wishlistSlice.js';
import { logout } from '@/features/authSlice.js';
import useMenu from '@/hooks/useMenu';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';
import MegaMenu from './MegaMenu';
import MobileDrawer from './MobileDrawer';
import SearchOverlay from './SearchOverlay';

export default function Header() {
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [searchOverlayOpen, setSearchOverlayOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const shopTimeoutRef = useRef(null);
  const userDropdownRef = useRef(null);

  const { petTypes } = useMenu();

  // Redux Selectors
  const cartCount = useSelector(selectCartItemCount);
  const wishlistCount = useSelector(selectWishlistCount);
  const { isAuthenticated, user } = useSelector((state) => state.auth || {});

  // Close account dropdown on click outside or Esc
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target)) {
        setUserDropdown(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setUserDropdown(false);
      }
    };
    if (userDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [userDropdown]);

  const handleShopMouseEnter = () => {
    clearTimeout(shopTimeoutRef.current);
    setMegaOpen(true);
  };

  // Short grace period so the pointer can travel from the button to the panel.
  const handleShopMouseLeave = () => {
    clearTimeout(shopTimeoutRef.current);
    shopTimeoutRef.current = setTimeout(() => {
      setMegaOpen(false);
    }, 250);
  };

  useEffect(() => () => clearTimeout(shopTimeoutRef.current), []);

  const isShopActive =
    location.pathname === '/shop' &&
    !location.search.includes('badge=');

  const navChipCls = (active) =>
    cn(
      'inline-flex items-center px-3 py-2 min-h-[40px] rounded-full border-2 text-xs font-extrabold tracking-wider transition-colors',
      recipes.focusRing,
      active
        ? 'border-velvet-plum bg-velvet-golden text-velvet-plum shadow-sticker-sm'
        : 'border-transparent text-velvet-plum hover:border-velvet-plum hover:bg-white'
    );

  const iconBtnCls = cn(
    'w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border-2 border-transparent text-velvet-plum hover:border-velvet-plum hover:bg-white transition-colors relative',
    recipes.focusRing
  );

  return (
    <>
      <header className="sticky top-0 z-40 bg-velvet-page border-b-3 border-velvet-plum font-body">
        <div className={recipes.container}>
          <div className="flex items-center justify-between h-20 gap-2">
            {/* Mobile & Tablet round 44px Hamburger button (below 1024px) */}
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className={cn(
                'lg:hidden w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border-3 border-velvet-plum bg-white text-velvet-plum shadow-sticker-sm',
                recipes.stickerInteractive,
                recipes.focusRing
              )}
              aria-label="Open mobile menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Fredoka purple wordmark */}
            <Link
              to="/"
              className={cn(
                'inline-flex items-center gap-2.5 py-1.5 px-2 rounded-full',
                recipes.focusRing
              )}
            >
              <span className="w-9 h-9 rounded-full bg-velvet-golden border-2 border-velvet-plum flex items-center justify-center text-velvet-plum shrink-0">
                <PawPrint className="w-4 h-4" />
              </span>
              <span className="font-display font-semibold text-xl sm:text-2xl text-velvet-purple tracking-tight whitespace-nowrap">
                The Velvet Tails
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1.5 xl:gap-2.5 h-full" aria-label="Main navigation">
              <NavLink to="/" className={({ isActive }) => navChipCls(isActive)}>
                HOME
              </NavLink>

              {/* Shop with Mega Menu Trigger */}
              <div
                className="relative h-full flex items-center"
                onMouseEnter={handleShopMouseEnter}
                onMouseLeave={handleShopMouseLeave}
              >
                <Link
                  to="/shop"
                  aria-haspopup="true"
                  aria-expanded={megaOpen}
                  onFocus={handleShopMouseEnter}
                  className={cn(navChipCls(isShopActive), 'gap-1')}
                >
                  <span>SHOP</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </Link>
              </div>

              {petTypes.map((p) => (
                <NavLink
                  key={p.id}
                  to={`/${p.slug}`}
                  className={({ isActive }) => navChipCls(isActive)}
                >
                  {p.name.toUpperCase()}
                </NavLink>
              ))}

              <Link
                to="/shop?badge=new"
                className={cn(navChipCls(location.search.includes('badge=new')), 'gap-1.5')}
              >
                <span>NEW</span>
                <span className="w-2 h-2 rounded-full bg-velvet-golden border border-velvet-plum" />
              </Link>

              <Link
                to="/shop?badge=bestseller"
                className={navChipCls(location.search.includes('badge=bestseller'))}
              >
                BESTSELLERS
              </Link>

              <NavLink to="/our-story" className={({ isActive }) => navChipCls(isActive)}>
                OUR STORY
              </NavLink>
            </nav>

            {/* Right Action Icons (below 1024px: search + cart only; desktop: search, account, wishlist, cart) */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSearchOverlayOpen(true)}
                className={iconBtnCls}
                aria-label="Search Catalog"
              >
                <Search className="w-5 h-5" />
              </button>

              <div className="relative hidden lg:block" ref={userDropdownRef}>
                {isAuthenticated ? (
                  <div>
                    <button
                      type="button"
                      onClick={() => setUserDropdown(!userDropdown)}
                      className={iconBtnCls}
                      aria-label="User account"
                    >
                      <User className="w-5 h-5" />
                    </button>

                    {userDropdown && (
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-card shadow-sticker border-3 border-velvet-plum py-2 z-50 animate-fadeIn">
                        <div className="px-4 py-2.5 border-b-2 border-velvet-line text-xs font-medium text-velvet-muted">
                          Signed in as{' '}
                          <span className="font-extrabold text-velvet-plum">
                            {user?.name || 'Customer'}
                          </span>
                        </div>
                        <Link
                          to="/account"
                          onClick={() => setUserDropdown(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-velvet-ink hover:bg-velvet-lavender"
                        >
                          <User className="w-4 h-4" /> My Account
                        </Link>
                        <Link
                          to="/account/orders"
                          onClick={() => setUserDropdown(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-velvet-ink hover:bg-velvet-lavender"
                        >
                          <Package className="w-4 h-4" /> My Orders
                        </Link>
                        {user?.role === 'admin' && (
                          <Link
                            to="/admin"
                            onClick={() => setUserDropdown(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-velvet-purple font-extrabold hover:bg-velvet-lavender"
                          >
                            <Shield className="w-4 h-4" /> Admin
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            dispatch(logout());
                            setUserDropdown(false);
                            navigate('/');
                          }}
                          className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-xs font-bold text-red-700 hover:bg-red-50"
                        >
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link to="/login" className={iconBtnCls} aria-label="Sign in">
                    <User className="w-5 h-5" />
                  </Link>
                )}
              </div>

              <Link
                to="/account/wishlist"
                className={cn(iconBtnCls, 'hidden lg:inline-flex')}
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-velvet-golden border border-velvet-plum" />
                )}
              </Link>

              <Link to="/cart" className={iconBtnCls} aria-label="Shopping Cart">
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-velvet-golden text-velvet-plum border-2 border-velvet-plum text-xs min-w-[22px] h-[22px] px-1 rounded-full flex items-center justify-center font-extrabold">
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* Mega Menu Overlay */}
        <MegaMenu
          isOpen={megaOpen}
          onClose={() => setMegaOpen(false)}
          onMouseEnter={handleShopMouseEnter}
          onMouseLeave={handleShopMouseLeave}
        />
      </header>

      <MobileDrawer
        isOpen={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
      />

      <SearchOverlay
        isOpen={searchOverlayOpen}
        onClose={() => setSearchOverlayOpen(false)}
      />
    </>
  );
}