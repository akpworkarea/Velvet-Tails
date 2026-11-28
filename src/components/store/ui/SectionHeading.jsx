// Section title with eyebrow and tilted gold highlighter accent; props: { eyebrow, title, accent, align = 'center', className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function SectionHeading({ eyebrow, title, accent, align = 'center', className = '' }) {
  const alignment = align === 'left' ? 'text-left' : 'text-center';

  return (
    <div className={cn('mb-8 md:mb-10', alignment, className)}>
      {eyebrow && (
        <p className={cn(recipes.eyebrow, 'mb-2.5')}>
          {eyebrow}
        </p>
      )}
      <h2 className="font-display font-semibold text-[30px] md:text-[40px] lg:text-[48px] leading-[1.1] text-velvet-plum">
        {title}{' '}
        {accent && (
          <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-2">
            {accent}
          </span>
        )}
      </h2>
    </div>
  );
}