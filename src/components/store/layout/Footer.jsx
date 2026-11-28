// Plum Tag Shop footer with CSS radial-gradient scalloped top edge and 1/2/4-col links; props: none.
import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Clock, PawPrint } from 'lucide-react';
import { CONTACT, SOCIAL, PAYMENT_BADGES, RETURN_DAYS } from '@/config/storeRules';
import { recipes } from '@/theme/recipes';
import { cn } from '@/utils/cn';

const InstagramIcon = ({ className = 'w-4 h-4' }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const linkCls = cn('hover:text-velvet-golden transition-colors inline-block py-0.5 rounded', recipes.focusRing);

  return (
    <footer className="relative bg-velvet-plum text-white font-body pt-14 pb-8 mt-16">
      {/* CSS radial-gradient scalloped top edge */}
      <div
        aria-hidden="true"
        className="footer-scallop absolute -top-4 left-0 right-0 h-4 pointer-events-none"
      />

      <div className={recipes.container}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Column 1: Brand & Social */}
          <div className="space-y-4">
            <Link to="/" className={cn('inline-flex items-center gap-2.5 rounded-full py-1', recipes.focusRing)}>
              <span className="w-9 h-9 rounded-full bg-velvet-golden border-2 border-white flex items-center justify-center text-velvet-plum shrink-0">
                <PawPrint className="w-4 h-4" />
              </span>
              <span className="font-display font-semibold text-xl text-white tracking-tight">
                The Velvet Tails
              </span>
            </Link>
            <p className="text-xs text-white/80 leading-relaxed max-w-xs">
              Playful, sturdy, comfort-first pet essentials crafted for everyday walks and royal lounging.
            </p>
            {SOCIAL.instagram && (
              <a
                href={SOCIAL.instagram}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  'inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full border-2 border-velvet-golden text-xs font-extrabold text-velvet-golden hover:bg-velvet-golden hover:text-velvet-plum transition-colors',
                  recipes.focusRing
                )}
              >
                <InstagramIcon className="w-4 h-4" /> Follow Instagram
              </a>
            )}
          </div>

          {/* Column 2: Shop */}
          <div className="space-y-3">
            <h4 className="font-display font-semibold text-base text-velvet-golden tracking-wide">
              Shop
            </h4>
            <ul className="space-y-2 text-xs text-white/85">
              <li><Link to="/shop" className={linkCls}>All Products</Link></li>
              <li><Link to="/dogs" className={linkCls}>Dogs</Link></li>
              <li><Link to="/cats" className={linkCls}>Cats</Link></li>
              <li><Link to="/shop?badge=new" className={linkCls}>New Arrivals</Link></li>
              <li><Link to="/shop?badge=bestseller" className={linkCls}>Bestsellers</Link></li>
            </ul>
          </div>

          {/* Column 3: Care & Story */}
          <div className="space-y-3">
            <h4 className="font-display font-semibold text-base text-velvet-golden tracking-wide">
              Care &amp; About
            </h4>
            <ul className="space-y-2 text-xs text-white/85">
              <li><Link to="/contact" className={linkCls}>Contact Us</Link></li>
              <li><Link to="/return-policy" className={linkCls}>Returns &amp; Refunds ({RETURN_DAYS}-Day Policy)</Link></li>
              <li><Link to="/track-order" className={linkCls}>Track Your Order</Link></li>
              <li><Link to="/our-story" className={linkCls}>Our Story</Link></li>
              <li><Link to="/privacy-policy" className={linkCls}>Privacy Policy</Link></li>
              <li><Link to="/terms" className={linkCls}>Terms &amp; Conditions</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact & Payments */}
          <div className="space-y-4">
            <h4 className="font-display font-semibold text-base text-velvet-golden tracking-wide">
              Get in Touch
            </h4>
            <div className="space-y-2.5 text-xs text-white/85">
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-velvet-golden shrink-0" />
                <a href={`mailto:${CONTACT.email}`} className={linkCls}>{CONTACT.email}</a>
              </p>
              {CONTACT.phone && (
                <p className="flex items-center gap-2">
                  <span>{CONTACT.phone}</span>
                </p>
              )}
              {CONTACT.hours && (
                <p className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-velvet-golden mt-0.5 shrink-0" />
                  <span>{CONTACT.hours}</span>
                </p>
              )}
            </div>

            <div className="pt-1">
              <span className="text-xs uppercase tracking-wider font-extrabold text-velvet-golden block mb-2">
                We Accept
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PAYMENT_BADGES.map((badge) => (
                  <span
                    key={badge}
                    className="px-2.5 py-1 border-2 border-velvet-plum-soft rounded-full bg-white text-xs font-extrabold tracking-wider text-velvet-plum"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t-2 border-velvet-plum-soft flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-white/75">
          <p>© {currentYear} The Velvet Tails. All rights reserved.</p>
          <div className="flex gap-5">
            <Link to="/privacy-policy" className={linkCls}>Privacy Policy</Link>
            <Link to="/terms" className={linkCls}>Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}