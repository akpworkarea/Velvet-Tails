// Gold-outlined pill button for footer social links reusing InstagramIcon; props: { href, label, className = '' }.
import React from 'react';
import InstagramIcon from '@/components/store/ui/InstagramIcon';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function SocialLink({ href, label = 'Follow Instagram', className = '' }) {
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn(
        'inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full border-2 border-velvet-golden text-xs font-extrabold uppercase tracking-wider text-velvet-golden hover:bg-velvet-golden hover:text-velvet-plum transition-colors',
        recipes.focusRing,
        className
      )}
    >
      <InstagramIcon className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </a>
  );
}
