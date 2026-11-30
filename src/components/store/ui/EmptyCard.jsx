// Sticker-styled empty state card for account and order views; props: { icon, title, text, action, className = '' }.
import React from 'react';
import { Link } from 'react-router-dom';
import StickerCard from './StickerCard';
import Button from './Button';
import { cn } from '@/utils/cn';

export default function EmptyCard({ icon: Icon, title, text, action, className = '' }) {
  return (
    <StickerCard
      fill="white"
      shadow="md"
      className={cn('text-center py-10 px-5 sm:py-14 sm:px-8 space-y-4 font-body', className)}
    >
      {Icon && (
        <span
          aria-hidden="true"
          className="mx-auto w-16 h-16 rounded-full bg-velvet-golden border-3 border-velvet-plum text-velvet-plum flex items-center justify-center shadow-sticker-sm"
        >
          <Icon className="w-7 h-7" strokeWidth={2.25} />
        </span>
      )}
      {title && (
        <h2 className="font-display font-semibold text-xl sm:text-2xl text-velvet-plum">
          {title}
        </h2>
      )}
      {text && (
        <p className="text-sm text-velvet-muted max-w-[380px] mx-auto leading-relaxed">
          {text}
        </p>
      )}
      {action && (
        <div className="pt-1">
          {React.isValidElement(action) ? (
            action
          ) : action.to ? (
            <Link to={action.to} className="inline-block">
              <Button>{action.label}</Button>
            </Link>
          ) : action.label ? (
            <Button onClick={action.onClick}>{action.label}</Button>
          ) : null}
        </div>
      )}
    </StickerCard>
  );
}
