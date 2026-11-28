// Purple ticket-style banner strips with dashed gold divider; props: { banners = [] }.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Ticket } from 'lucide-react';
import Container from './Container';
import Button from '../ui/Button';

const isExternal = (url = '') => /^https?:\/\//i.test(url);

function BannerCta({ url, label }) {
  if (!url || !label) return null;
  if (isExternal(url)) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="inline-block">
        <Button variant="gold" size="lg">
          <span>{label}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </a>
    );
  }
  return (
    <Link to={url} className="inline-block">
      <Button variant="gold" size="lg">
        <span>{label}</span>
        <ArrowRight className="w-4 h-4" />
      </Button>
    </Link>
  );
}

export default function TicketBanner({ banners = [] }) {
  if (!banners.length) return null;

  return (
    <Container>
      <div className="space-y-6">
        {banners.map((b) => (
          <div
            key={b.id || b.title}
            className="relative bg-velvet-purple text-white border-3 border-velvet-plum rounded-card shadow-sticker-lg overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
              {/* Left 2fr content */}
              <div className="md:col-span-8 p-6 sm:p-10 space-y-3 flex flex-col justify-center">
                {b.eyebrow && (
                  <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-velvet-golden text-velvet-plum border-2 border-velvet-plum text-xs font-extrabold uppercase tracking-wider">
                    <Ticket className="w-3.5 h-3.5" />
                    <span>{b.eyebrow}</span>
                  </span>
                )}
                <h2 className="font-display font-semibold text-2xl sm:text-4xl leading-tight text-white">
                  {b.title}
                </h2>
                {b.subtitle && (
                  <p className="font-display font-medium text-lg text-velvet-golden">{b.subtitle}</p>
                )}
                {b.body && (
                  <p className="text-sm text-white/90 max-w-xl leading-relaxed">{b.body}</p>
                )}
              </div>

              {/* Right 1fr ticket stub with dashed gold divider */}
              <div className="md:col-span-4 border-t-3 md:border-t-0 md:border-l-3 border-dashed border-velvet-golden p-6 sm:p-8 bg-velvet-plum/35 flex flex-col items-start md:items-center justify-center gap-4 text-left md:text-center">
                {b.image?.url && (
                  <img
                    src={b.image.url}
                    alt={b.imageAlt || ''}
                    loading="lazy"
                    decoding="async"
                    className="w-full max-w-[200px] aspect-16/10 object-cover rounded-2xl border-2 border-velvet-golden"
                  />
                )}
                <BannerCta url={b.ctaUrl} label={b.ctaLabel || 'Shop Offer'} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
