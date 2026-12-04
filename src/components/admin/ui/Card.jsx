// Plum Console surface container with 1px hairline border and subtle shadow; props: { className = '', children, ...rest }.
import React from 'react';
import { cn } from '@/utils/cn';

export default function Card({ className = '', children, ...rest }) {
  return (
    <div
      className={cn(
        'bg-white border border-velvet-line rounded-console-lg shadow-console',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
