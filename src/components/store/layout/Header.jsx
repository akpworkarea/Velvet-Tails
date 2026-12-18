// Sticky Tag Shop storefront header with real SVG logo, NavItem pills, all-breakpoint utility icons, and mega menu/drawer triggers; props: none.
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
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
} from 'lucide-react';
import { selectCartItemCount } from '@/features/cartSlice.js';
import { selectWishlistCount } from '@/features/wishlistSlice.js';
import { logout } from '@/features/authSlice.js';
import useMenu from '@/hooks/useMenu';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';
import CountBadge from '@/components/store/ui/CountBadge';
import NavItem from './NavItem';
import HeaderIconButton from './HeaderIconButton';
import MegaMenu from './MegaMenu';
import MobileDrawer from './MobileDrawer';
import SearchOverlay from './SearchOverlay';

// Max pet types shown in the top bar (the 4th only from 2xl). Every pet type is still reachable via the Shop mega menu / mobile drawer.
const NAV_PET_LIMIT = 4;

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

  return (
    <>
      <header className="sticky top-0 z-40 bg-velvet-page border-b-3 border-velvet-plum font-body">
        <div className="max-w-7xl mx-auto px-3 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[72px] md:h-20 gap-1.5 sm:gap-2">
            {/* Left cluster: Hamburger (below xl) + Brand Logo */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className={cn(
                  'xl:hidden w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border-3 border-velvet-plum bg-white text-velvet-plum shadow-sticker-sm shrink-0',
                  recipes.stickerInteractive,
                  recipes.focusRing
                )}
                aria-label="Open mobile menu"
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>

              <Link
                to="/"
                className={cn(
                  'inline-flex items-center py-1 rounded-xl shrink-0',
                  recipes.focusRing
                )}
              >
                <img
                  src="/logo/Color logo - no background rect.svg"
                  alt="The Velvet Tails"
                  width="150"
                  height="48"
                  className="h-11 md:h-12 w-auto max-w-[104px] min-[380px]:max-w-none object-contain block"
                />
              </Link>
            </div>

            {/* Desktop Navigation Links (xl+) */}
            <nav className="hidden xl:flex flex-1 min-w-0 items-center justify-center gap-0.5 2xl:gap-1.5 h-full overflow-x-auto no-scrollbar" aria-label="Main navigation">
              <NavItem to="/" end>
                HOME
              </NavItem>

              {/* Shop with Mega Menu Trigger */}
              <div
                className="relative h-full flex items-center"
                onMouseEnter={handleShopMouseEnter}
                onMouseLeave={handleShopMouseLeave}
              >
                <NavItem
                  to="/shop"
                  useLink
                  active={isShopActive}
                  aria-haspopup="true"
                  aria-expanded={megaOpen}
                  onFocus={handleShopMouseEnter}
                >
                  <span>SHOP</span>
                  <ChevronDown className="w-3.5 h-3.5 ml-1" aria-hidden="true" />
                </NavItem>
              </div>

              {petTypes.slice(0, NAV_PET_LIMIT).map((p, i) => (
                <NavItem
                  key={p.id}
                  to={`/${p.slug}`}
                  className={i >= 3 ? 'hidden 2xl:inline-flex' : ''}
                  title={p.name}
                >
                  <span className="truncate">{p.name.toUpperCase()}</span>
                </NavItem>
              ))}

              <NavItem
                to="/shop?badge=new"
                useLink
                active={location.search.includes('badge=new')}
              >
                <span>NEW</span>
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-velvet-golden border-2 border-velvet-plum ml-1.5 shrink-0"
                />
              </NavItem>

              <NavItem
                to="/shop?badge=bestseller"
                useLink
                active={location.search.includes('badge=bestseller')}
              >
                BESTSELLERS
              </NavItem>

              <NavItem to="/our-story">
                OUR STORY
              </NavItem>
            </nav>

            {/* Right Utility Icons (always visible on every screen size) */}
            <div className="flex items-center gap-0 min-[400px]:gap-1 shrink-0">
              <HeaderIconButton
                onClick={() => setSearchOverlayOpen(true)}
                label="Search Catalog"
              >
                <Search className="w-5 h-5" aria-hidden="true" />
              </HeaderIconButton>

              <div className="relative" ref={userDropdownRef}>
                {isAuthenticated ? (
                  <>
                    <HeaderIconButton
                      onClick={() => setUserDropdown((prev) => !prev)}
                      label="User account"
                      aria-expanded={userDropdown}
                      aria-haspopup="menu"
                    >
                      <User className="w-5 h-5" aria-hidden="true" />
                    </HeaderIconButton>

                    {userDropdown && (
                      <div
                        role="menu"
                        className="absolute right-0 mt-2 w-56 bg-white rounded-[20px] shadow-sticker border-3 border-velvet-plum py-2 z-50 motion-safe:animate-fadeIn motion-reduce:animate-none"
                      >
                        <div className="px-4 py-2.5 border-b-2 border-dashed border-velvet-lavender-deep text-xs font-medium text-velvet-muted break-words">
                          Signed in as{' '}
                          <span className="font-extrabold text-velvet-plum">
                            {user?.name || 'Customer'}
                          </span>
                        </div>
                        <Link
                          to="/account"
                          role="menuitem"
                          onClick={() => setUserDropdown(false)}
                          className={cn(
                            'flex items-center gap-2.5 px-4 min-h-[44px] text-xs font-bold text-velvet-ink hover:bg-velvet-lavender transition-colors',
                            recipes.focusRing
                          )}
                        >
                          <User className="w-4 h-4 shrink-0" aria-hidden="true" /> My Account
                        </Link>
                        <Link
                          to="/account/orders"
                          role="menuitem"
                          onClick={() => setUserDropdown(false)}
                          className={cn(
                            'flex items-center gap-2.5 px-4 min-h-[44px] text-xs font-bold text-velvet-ink hover:bg-velvet-lavender transition-colors',
                            recipes.focusRing
                          )}
                        >
                          <Package className="w-4 h-4 shrink-0" aria-hidden="true" /> My Orders
                        </Link>
                        {user?.role === 'admin' && (
                          <Link
                            to="/admin"
                            role="menuitem"
                            onClick={() => setUserDropdown(false)}
                            className={cn(
                              'flex items-center gap-2.5 px-4 min-h-[44px] text-xs text-velvet-purple font-extrabold hover:bg-velvet-lavender transition-colors',
                              recipes.focusRing
                            )}
                          >
                            <Shield className="w-4 h-4 shrink-0" aria-hidden="true" /> Admin
                          </Link>
                        )}
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            dispatch(logout());
                            setUserDropdown(false);
                            navigate('/');
                          }}
                          className={cn(
                            'flex items-center gap-2.5 w-full text-left px-4 min-h-[44px] text-xs font-bold text-velvet-plum hover:bg-velvet-lavender transition-colors',
                            recipes.focusRing
                          )}
                        >
                          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" /> Logout
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <HeaderIconButton to="/login" label="Sign in">
                    <User className="w-5 h-5" aria-hidden="true" />
                  </HeaderIconButton>
                )}
              </div>

              <HeaderIconButton
                to="/account/wishlist"
                className="hidden sm:inline-flex"
                label="Wishlist"
                badge={<CountBadge count={wishlistCount} className="absolute -top-0.5 -right-0.5" />}
              >
                <Heart className="w-5 h-5" aria-hidden="true" />
              </HeaderIconButton>

              <HeaderIconButton
                to="/cart"
                label="Shopping Cart"
                badge={<CountBadge count={cartCount} className="absolute -top-0.5 -right-0.5" />}
              >
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              </HeaderIconButton>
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