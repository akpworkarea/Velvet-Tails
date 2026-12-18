// Plum Tag Shop footer with scalloped top edge and 1/2/5-column layout; props: none.
import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Clock, Phone } from 'lucide-react';
import { CONTACT, SOCIAL, RETURN_DAYS } from '@/config/storeRules';
import { recipes } from '@/theme/recipes';
import { cn } from '@/utils/cn';
import useMenu from '@/hooks/useMenu';
import FooterColumn from './FooterColumn';
import PaymentBadges from './PaymentBadges';
import SocialLink from './SocialLink';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { petTypes } = useMenu();
  const linkCls = cn(
    'hover:text-velvet-golden transition-colors inline-block py-0.5 rounded',
    recipes.focusRing
  );

  // Pet links come from the same menu API as the header, so nav and footer never disagree.
  // Falls back to Dogs/Cats while the menu is loading or if the request fails.
  const petLinks = petTypes.length
    ? petTypes.slice(0, 8).map((p) => ({ to: `/${p.slug}`, label: p.name }))
    : [
        { to: '/dogs', label: 'Dogs' },
        { to: '/cats', label: 'Cats' },
      ];

  const shopLinks = [
    { to: '/shop', label: 'All Products' },
    ...petLinks,
    { to: '/shop?badge=new', label: 'New Arrivals' },
    { to: '/shop?badge=bestseller', label: 'Bestsellers' },
  ];

  const customerCareLinks = [
    { to: '/contact', label: 'Contact Us' },
    { to: '/track-order', label: 'Track Your Order' },
    { to: '/return-policy', label: `Returns & Refunds (${RETURN_DAYS}-Day Policy)` },
  ];

  const aboutLinks = [
    { to: '/our-story', label: 'Our Story' },
    { to: '/contact', label: 'Contact Us' },
    { to: '/track-order', label: 'Track Your Order' },
    { to: '/privacy-policy', label: 'Privacy Policy' },
    { to: '/terms', label: 'Terms & Conditions' },
  ];

  return (
    <footer className="relative bg-velvet-plum text-velvet-lavender font-body pt-[72px] pb-7 mt-16">
      {/* CSS radial-gradient scalloped top edge */}
      <div
        aria-hidden="true"
        className="footer-scallop absolute -top-4 left-0 right-0 h-4 pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-5 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.4fr] gap-10 mb-12">
          {/* Column 1: Brand & Social */}
          <div className="space-y-4">
            <Link
              to="/"
              className={cn(
                'inline-flex items-center bg-white border-3 border-velvet-golden rounded-full px-4 py-2',
                recipes.focusRing
              )}
            >
              <img
                src="/logo/Color logo - no background rect.svg"
                alt="The Velvet Tails"
                width="150"
                height="48"
                className="h-10 w-auto object-contain block"
              />
            </Link>
            <p className="text-sm text-velvet-lavender leading-relaxed max-w-xs">
              Playful, sturdy, comfort-first pet essentials crafted for everyday walks and royal lounging.
            </p>
            <SocialLink href={SOCIAL.instagram} label="Follow Instagram" />
          </div>

          {/* Column 2: Shop */}
          <FooterColumn title="Shop" links={shopLinks} />

          {/* Column 3: Customer Care */}
          <FooterColumn title="Customer Care" links={customerCareLinks} />

          {/* Column 4: About Us */}
          <FooterColumn title="About Us" links={aboutLinks} />

          {/* Column 5: Contact Us */}
          <FooterColumn title="Contact Us" className="space-y-4">
            <div className="space-y-2.5 text-sm text-velvet-lavender">
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-velvet-golden shrink-0" aria-hidden="true" />
                <a href={`mailto:${CONTACT.email}`} className={linkCls}>
                  {CONTACT.email}
                </a>
              </p>
              {CONTACT.phone && (
                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-velvet-golden shrink-0" aria-hidden="true" />
                  <span>{CONTACT.phone}</span>
                </p>
              )}
              {CONTACT.hours && (
                <p className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-velvet-golden mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{CONTACT.hours}</span>
                </p>
              )}
            </div>

            <PaymentBadges />
          </FooterColumn>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t-2 border-dashed border-white/25 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-velvet-lavender">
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