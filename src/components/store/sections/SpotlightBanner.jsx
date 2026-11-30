// Purple ticket-style spotlight banner with dashed gold divider; props: { eyebrow, title, accent, body, chips = [], cta, image, imageAlt = '', icon, flip = false }.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from './Container';
import ArchImage from './ArchImage';
import Button from '../ui/Button';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function SpotlightBanner({
  eyebrow,
  title,
  accent,
  body,
  chips = [],
  cta,
  image,
  imageAlt = '',
  icon,
  flip = false,
}) {
  return (
    <Container>
      <div className="bg-velvet-purple text-white border-3 border-velvet-plum rounded-card shadow-sticker-lg overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div
            className={cn(
              'lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-4',
              flip && 'lg:order-2'
            )}
          >
            {eyebrow && (
              <span className="inline-block self-start text-xs md:text-[13px] font-body font-extrabold uppercase tracking-[0.14em] text-velvet-golden">
                {eyebrow}
              </span>
            )}
            <h2 className="font-display font-semibold text-white text-[28px] sm:text-[36px] lg:text-[40px] leading-[1.12]">
              {title}
              {accent && (
                <span className="inline-block mt-2 bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-1 text-xl sm:text-2xl lg:text-[28px] leading-snug">
                  {accent}
                </span>
              )}
            </h2>
            {body && (
              <p className="text-sm md:text-base text-white/90 leading-relaxed max-w-xl">
                {body}
              </p>
            )}

            {chips.length > 0 && (
              <ul className="flex flex-wrap gap-2.5 pt-1">
                {chips.map((chip) => (
                  <li key={chip.label}>
                    <Link
                      to={chip.to}
                      className={cn(
                        'inline-flex items-center min-h-[44px] px-4 py-2 rounded-full bg-white border-3 border-velvet-plum shadow-sticker-sm text-xs font-extrabold uppercase tracking-wider text-velvet-plum hover:bg-velvet-golden transition-colors',
                        recipes.stickerInteractive,
                        recipes.focusRing
                      )}
                    >
                      {chip.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {cta && (
              <div className="pt-2">
                <Link to={cta.to} className="inline-block">
                  <Button variant="gold" size="lg">
                    <span>{cta.label}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            )}
          </div>

          <div
            className={cn(
              'lg:col-span-5 p-6 sm:p-8 lg:p-10 bg-velvet-plum/35 flex items-center justify-center border-t-3 border-dashed border-velvet-golden lg:border-t-0',
              flip ? 'lg:order-1 lg:border-r-3' : 'lg:border-l-3'
            )}
          >
            <ArchImage
              src={image}
              alt={imageAlt}
              icon={icon}
              shape="card"
              tone={3}
              className="w-full max-w-[360px] aspect-16/10 shadow-sticker-sm border-velvet-golden"
            />
          </div>
        </div>
      </div>
    </Container>
  );
}
