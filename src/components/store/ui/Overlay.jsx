// Shared modal overlay with plum backdrop, Escape close, and scroll lock; props: { isOpen, onClose, placement = 'center', zIndex = 'z-50', label, labelledBy, describedBy, backdropClassName = '', className = '', children }.
import React, { useEffect } from 'react';
import { cn } from '@/utils/cn';

const PLACEMENTS = {
  center: 'items-center justify-center p-4',
  top: 'items-start justify-center pt-10 px-3 md:pt-16 lg:pt-20 md:px-6',
  left: 'items-stretch justify-start',
};

export default function Overlay({
  isOpen,
  onClose,
  placement = 'center',
  zIndex = 'z-50',
  label,
  labelledBy,
  describedBy,
  backdropClassName = '',
  className = '',
  children,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={cn(
        'fixed inset-0 overflow-y-auto flex font-body',
        zIndex,
        PLACEMENTS[placement] || PLACEMENTS.center,
        className
      )}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          'fixed inset-0 bg-velvet-plum/60 motion-safe:animate-opacityIn motion-reduce:animate-none',
          backdropClassName
        )}
      />
      {children}
    </div>
  );
}
