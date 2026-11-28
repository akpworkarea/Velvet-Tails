// Scroll-triggered fade-up reveal respecting prefers-reduced-motion; props: { children, index = 0, className = '' }.
import React from 'react';
import useInView from '@/hooks/useInView';
import { cn } from '@/utils/cn';

const STAGGER = ['delay-0', 'delay-[60ms]', 'delay-[120ms]', 'delay-[180ms]', 'delay-[240ms]'];

export default function Reveal({ children, index = 0, className = '' }) {
  const [ref, inView] = useInView();
  const delayCls = STAGGER[Math.min(Math.max(index, 0), 4)];

  return (
    <div
      ref={ref}
      className={cn(
        'motion-safe:transition-[opacity,transform] motion-safe:duration-slow ease-out',
        delayCls,
        inView ? 'opacity-100 translate-y-0' : 'motion-safe:opacity-0 motion-safe:translate-y-3',
        className
      )}
    >
      {children}
    </div>
  );
}
