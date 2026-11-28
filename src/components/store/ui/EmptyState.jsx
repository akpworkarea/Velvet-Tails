// Sticker-styled empty or error card with optional action; props: { icon: Icon, title = 'No items found', description, actionText, onAction, actionLink, className = '' }.
import React from 'react';
import { Link } from 'react-router-dom';
import Button from './Button';
import StickerCard from './StickerCard';
import { cn } from '@/utils/cn';

export default function EmptyState({
  icon: Icon,
  title = 'No items found',
  description,
  actionText,
  onAction,
  actionLink,
  className = '',
}) {
  return (
    <StickerCard
      fill="white"
      shadow="md"
      className={cn('text-center py-12 px-6 sm:p-12 space-y-4 font-body', className)}
    >
      {Icon && (
        <div className="w-14 h-14 mx-auto rounded-full bg-velvet-golden border-3 border-velvet-plum flex items-center justify-center text-velvet-plum">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="font-display font-semibold text-2xl sm:text-3xl text-velvet-plum">{title}</h3>
      {description && (
        <p className="text-sm text-velvet-muted max-w-md mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {actionText && (
        <div className="pt-2">
          {actionLink ? (
            <Link to={actionLink} className="inline-block">
              <Button>{actionText}</Button>
            </Link>
          ) : (
            <Button onClick={onAction}>{actionText}</Button>
          )}
        </div>
      )}
    </StickerCard>
  );
}
