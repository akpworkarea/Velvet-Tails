// Two-column feature showcase with tilted TagCard and lavender quote callout; props: { eyebrow, title, accent, body, features = [], cta, image, imageAlt = '', icon, quote, reverse = false }.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import Container from './Container';
import ArchImage from './ArchImage';
import StickerCard from '../ui/StickerCard';
import TagCard from '../ui/TagCard';
import Button from '../ui/Button';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function SplitFeature({
  eyebrow,
  title,
  accent,
  body,
  features = [],
  cta,
  image,
  imageAlt = '',
  icon,
  quote,
  reverse = false,
}) {
  return (
    <Container>
      <StickerCard
        fill="white"
        shadow="md"
        className="p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center"
      >
        <div className={cn('space-y-4', reverse && 'lg:order-2')}>
          <TagCard rotate="left" shadow="md" hoverStraighten className="p-3.5 pt-0 pb-4">
            <ArchImage
              src={image}
              alt={imageAlt}
              icon={icon}
              shape="card"
              tone={3}
              className="w-full aspect-4/3 lg:aspect-5/4 border-2"
            />
          </TagCard>

          {quote && (
            <figure className="bg-velvet-lavender text-velvet-ink rounded-3xl border-3 border-velvet-plum p-4 sm:p-5 shadow-sticker-sm">
              <blockquote className="text-sm font-semibold leading-relaxed text-velvet-plum">
                “{quote.text}”
              </blockquote>
              {quote.author && (
                <figcaption className="text-xs uppercase tracking-wider font-extrabold text-velvet-gold-ink mt-2">
                  — {quote.author}
                </figcaption>
              )}
            </figure>
          )}
        </div>

        <div className="space-y-5">
          {eyebrow && <span className={recipes.eyebrow}>{eyebrow}</span>}
          <h2 className="font-display font-semibold text-velvet-plum text-[28px] md:text-[38px] leading-[1.12]">
            {title}
            {accent && (
              <span className="inline-block mt-2 bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-1 text-xl sm:text-2xl lg:text-[26px] leading-snug">
                {accent}
              </span>
            )}
          </h2>
          {body && <p className="text-sm md:text-base text-velvet-muted leading-relaxed">{body}</p>}

          {features.length > 0 && (
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 pt-1">
              {features.map((feature) => {
                const Icon = feature.icon || Check;
                return (
                  <li key={feature.title} className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span>
                      <span className="block text-xs font-extrabold uppercase tracking-wide text-velvet-plum">
                        {feature.title}
                      </span>
                      <span className="block text-xs text-velvet-muted leading-relaxed mt-0.5">
                        {feature.text}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          {cta && (
            <div className="pt-1">
              <Link to={cta.to} className="inline-block">
                <Button variant="primary" size="lg">
                  <span>{cta.label}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </StickerCard>
    </Container>
  );
}
