// Responsive filter bar container inside a Card with Clear filters action; props: { children, onReset, resetLabel = 'Clear filters', className = '' }.
import React from 'react';
import Card from './Card';
import Btn from './Btn';
import { cn } from '@/utils/cn';

export default function FilterBar({
  children,
  onReset,
  resetLabel = 'Clear filters',
  className = '',
}) {
  return (
    <Card className={cn('p-4 mb-4', className)}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
        {children}
        {onReset && (
          <div className="sm:col-span-2 lg:col-span-1 lg:justify-self-end w-full lg:w-auto">
            <Btn variant="outline" size="sm" onClick={onReset} className="w-full lg:w-auto">
              {resetLabel}
            </Btn>
          </div>
        )}
      </div>
    </Card>
  );
}
