// Checkout progress indicator; props: { current = 1 }.
import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const STEPS = [
  { label: 'Cart', to: '/cart' },
  { label: 'Details' },
  { label: 'Payment' },
];

export default function CheckoutSteps({ current = 1 }) {
  return (
    <ol className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm font-body" aria-label="Checkout progress">
      {STEPS.map((step, i) => {
        const done = i < current;
        const active = i === current;
        const body = (
          <>
            <span
              className={cn(
                'w-[34px] h-[34px] rounded-full border-3 border-velvet-plum flex items-center justify-center text-xs font-display font-bold shrink-0',
                done
                  ? 'bg-velvet-golden text-velvet-plum'
                  : active
                    ? 'bg-velvet-purple text-white'
                    : 'bg-white text-velvet-muted'
              )}
            >
              {done ? <Check className="w-4 h-4" strokeWidth={3} aria-hidden="true" /> : i + 1}
            </span>
            <span className={cn('font-extrabold whitespace-nowrap', active || done ? 'text-velvet-plum' : 'text-velvet-muted')}>
              {step.label}
            </span>
          </>
        );
        return (
          <React.Fragment key={step.label}>
            <li className="flex items-center gap-2" aria-current={active ? 'step' : undefined}>
              {done && step.to ? (
                <Link
                  to={step.to}
                  className={cn(
                    'min-h-[44px] inline-flex items-center gap-2 hover:text-velvet-purple rounded-full pr-1',
                    recipes.focusRing
                  )}
                >
                  {body}
                </Link>
              ) : (
                <span className="min-h-[44px] inline-flex items-center gap-2">{body}</span>
              )}
            </li>
            {i < STEPS.length - 1 && (
              <span aria-hidden="true" className="w-5 md:w-12 border-t-3 border-dashed border-velvet-plum shrink-0" />
            )}
          </React.Fragment>
        );
      })}
    </ol>
  );
}
