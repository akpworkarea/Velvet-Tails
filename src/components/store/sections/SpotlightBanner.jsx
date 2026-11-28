// Wide promotional sticker banner; props: { eyebrow, title, accent, body, chips = [], cta, image, imageAlt = '', icon, flip = false }.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from './Container';
import ArchImage from './ArchImage';
import StickerCard from '../ui/StickerCard';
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
      <StickerCard
        fill="lavender"
        shadow="lg"
        className="overflow-hidden p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center"
      >
        <div className={cn('space-y-4', flip && 'lg:order-2')}>
          {eyebrow && <span className={recipes.eyebrow}>{eyebrow}</span>}
          <h2 className="font-display font-semibold text-velvet-plum text-3xl sm:text-4xl leading-tight">
            {title}
            {accent && (
              <span className="inline-block mt-1.5 bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-1">
                {accent}
              </span>
            )}
          </h2>
          {body && <p className="text-sm md:text-base text-velvet-ink/85 leading-relaxed max-w-lg">{body}</p>}

          {chips.length > 0 && (
            <ul className="flex flex-wrap gap-2 pt-1">
              {chips.map((chip) => (
                <li key={chip.label}>
                  <Link
                    to={chip.to}
                    className={cn(
                      'inline-flex items-center min-h-[40px] px-4 py-1.5 rounded-full bg-white border-2 border-velvet-plum text-xs font-extrabold text-velvet-plum hover:bg-velvet-golden transition-colors',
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
                <Button variant="primary" size="lg">
                  <span>{cta.label}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          )}
        </div>

        <ArchImage
          src={image}
          alt={imageAlt}
          icon={icon}
          shape="card"
          tone={3}
          className="w-full aspect-16/10 shadow-sticker-sm"
        />
      </StickerCard>
    </Container>
  );
}
