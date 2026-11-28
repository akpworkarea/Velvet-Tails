// Two-column feature showcase with optional quote callout; props: { eyebrow, title, accent, body, features = [], cta, image, imageAlt = '', icon, quote, reverse = false }.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from './Container';
import ArchImage from './ArchImage';
import StickerCard from '../ui/StickerCard';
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
        <div className={cn('relative', reverse && 'lg:order-2')}>
          <ArchImage
            src={image}
            alt={imageAlt}
            icon={icon}
            shape="card"
            tone={3}
            className="w-full aspect-4/3 lg:aspect-5/4"
          />
          {quote && (
            <figure className="mt-4 sm:mt-0 sm:absolute sm:left-5 sm:bottom-5 sm:max-w-xs bg-velvet-plum text-white rounded-2xl border-3 border-velvet-plum p-4 shadow-sticker-sm">
              <blockquote className="text-xs italic leading-relaxed">“{quote.text}”</blockquote>
              {quote.author && (
                <figcaption className="text-xs uppercase tracking-wider font-extrabold text-velvet-golden mt-2">
                  — {quote.author}
                </figcaption>
              )}
            </figure>
          )}
        </div>

        <div className="space-y-5">
          {eyebrow && <span className={recipes.eyebrow}>{eyebrow}</span>}
          <h2 className="font-display font-semibold text-velvet-plum text-3xl sm:text-4xl leading-tight">
            {title}
            {accent && (
              <span className="inline-block mt-1.5 bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-1">
                {accent}
              </span>
            )}
          </h2>
          {body && <p className="text-sm md:text-base text-velvet-muted leading-relaxed">{body}</p>}

          {features.length > 0 && (
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 pt-1">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <li key={feature.title} className="flex gap-3">
                    <span className="w-10 h-10 rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum flex items-center justify-center shrink-0">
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
