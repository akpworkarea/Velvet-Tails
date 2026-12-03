// Shared plum CTA band with gold hard shadow and optional right image frame; props: { eyebrow, title, body, primaryCta, secondaryCta, image, imageAlt = '', showImage = false, align = 'split' }.
import React from 'react';
import { Link } from 'react-router-dom';
import Container from './Container';
import ImageFrame from '../ui/ImageFrame';
import Button from '../ui/Button';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

function CtaAction({ cta, variant = 'gold' }) {
  if (!cta?.label) return null;

  const isLightOutline = variant === 'outlineLight';
  const btn = isLightOutline ? (
    <span
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-body font-extrabold uppercase tracking-wider text-[15px] md:text-base px-7 py-3 min-h-[48px] border-3 border-white text-white hover:bg-white/10 transition-colors',
        recipes.stickerInteractive,
        recipes.focusRing
      )}
    >
      {cta.label}
    </span>
  ) : (
    <Button variant="gold" size="lg">
      {cta.label}
    </Button>
  );

  if (cta.href) {
    return (
      <a href={cta.href} className="inline-block">
        {btn}
      </a>
    );
  }
  return (
    <Link to={cta.to || '/shop'} className="inline-block">
      {btn}
    </Link>
  );
}

export default function CtaBand({
  eyebrow,
  title,
  body,
  primaryCta,
  secondaryCta,
  image,
  imageAlt = '',
  showImage = false,
  align = 'split',
}) {
  const hasMedia = showImage || Boolean(image);
  const centered = align === 'center' && !hasMedia;

  return (
    <Container>
      <div className="bg-velvet-plum text-white border-3 border-velvet-plum rounded-[36px] shadow-[8px_8px_0_theme(colors.velvet-golden)] overflow-hidden p-7 sm:p-10 lg:p-12">
        <div
          className={cn(
            hasMedia && 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-center'
          )}
        >
          <div
            className={cn(
              'space-y-4',
              hasMedia
                ? 'lg:col-span-8 text-center lg:text-left'
                : centered
                  ? 'max-w-2xl mx-auto text-center'
                  : 'text-left'
            )}
          >
            {eyebrow && (
              <span className="inline-block text-xs md:text-[13px] font-body font-extrabold uppercase tracking-[0.14em] text-velvet-golden">
                {eyebrow}
              </span>
            )}

            <h2 className="font-display font-semibold text-white text-[28px] sm:text-[36px] lg:text-[42px] leading-[1.12]">
              {title}
            </h2>

            {body && (
              <p
                className={cn(
                  'text-sm md:text-base text-velvet-lavender/90 max-w-xl leading-relaxed',
                  (hasMedia || centered) && 'mx-auto lg:mx-0',
                  centered && 'lg:mx-auto'
                )}
              >
                {body}
              </p>
            )}

            {(primaryCta || secondaryCta) && (
              <div
                className={cn(
                  'pt-1 flex flex-wrap gap-3.5 items-center',
                  centered ? 'justify-center' : 'justify-center lg:justify-start'
                )}
              >
                <CtaAction cta={primaryCta} variant="gold" />
                <CtaAction cta={secondaryCta} variant="outlineLight" />
              </div>
            )}
          </div>

          {hasMedia && (
            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <div className="w-full max-w-[224px]">
                <ImageFrame
                  src={image}
                  alt={imageAlt}
                  aspect="5/4"
                  radius="md"
                  outlined
                  className="w-full border-velvet-golden shadow-sticker-sm"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
