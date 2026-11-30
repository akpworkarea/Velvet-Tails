// Editorial sticker cards grid (1 col mobile, 3 cols from md+); props: { eyebrow, title, accent, subtitle, items = [] }.
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PawPrint } from 'lucide-react';
import Container from './Container';
import SectionHeading from '../ui/SectionHeading';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

function CardMedia({ src, icon = PawPrint, tone = 0 }) {
  const Icon = icon;
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(src) && failedSrc !== src;
  const bg = tone % 2 === 0 ? 'bg-velvet-lavender' : 'bg-velvet-cream';

  return (
    <div className={cn('relative aspect-4/3 w-full border-b-3 border-velvet-plum overflow-hidden', bg)}>
      {showImage ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="w-full h-full object-cover motion-safe:group-hover:scale-105 motion-safe:transition-transform duration-slow"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-velvet-purple/45">
          <Icon className="w-12 h-12" strokeWidth={1.75} />
        </div>
      )}
    </div>
  );
}

export default function EditorialCards({ eyebrow, title, accent, subtitle, items = [] }) {
  if (!items.length) return null;

  return (
    <Container>
      <SectionHeading eyebrow={eyebrow} title={title} accent={accent} className="!mb-2" />
      {subtitle && <p className="text-center text-sm text-velvet-muted mb-8">{subtitle}</p>}

      <ul className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 mt-6">
        {items.map((item, idx) => (
          <li key={item.title} className="h-full">
            <Link
              to={item.to}
              className={cn(
                'group flex flex-col h-full bg-white border-3 border-velvet-plum rounded-[30px] shadow-sticker-sm md:shadow-sticker overflow-hidden motion-safe:transition-transform duration-fast ease-out motion-safe:hover:-translate-y-0.5',
                recipes.focusRing
              )}
            >
              <CardMedia src={item.img || item.image} icon={item.icon} tone={idx} />
              <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-3">
                <div>
                  <h3 className="font-display font-semibold text-xl text-velvet-plum group-hover:text-velvet-purple transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-velvet-muted leading-relaxed mt-1.5">
                    {item.text || item.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 min-h-[44px] self-start text-xs font-extrabold uppercase tracking-wider text-velvet-purple underline underline-offset-4 decoration-2">
                  <span>Explore Pieces</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
