// src/components/checkout/CheckoutSteps.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

const STEPS = [
  { label: 'Cart', to: '/cart' },
  { label: 'Details' },
  { label: 'Payment' },
];

export default function CheckoutSteps({ current = 1 }) {
  return (
    <ol className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs" aria-label="Checkout progress">
      {STEPS.map((step, i) => {
        const done = i < current;
        const active = i === current;
        const body = (
          <>
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                done || active ? 'bg-velvet-purple border-velvet-purple text-white' : 'bg-white border-velvet-line text-velvet-muted'
              }`}
            >
              {done ? <Check className="w-3 h-3" /> : i + 1}
            </span>
            <span className={`font-semibold ${active ? 'text-velvet-ink' : 'text-velvet-muted'}`}>{step.label}</span>
          </>
        );
        return (
          <React.Fragment key={step.label}>
            <li className="flex items-center gap-1.5" aria-current={active ? 'step' : undefined}>
              {done && step.to ? (
                <Link to={step.to} className="flex items-center gap-1.5 hover:text-velvet-purple">
                  {body}
                </Link>
              ) : (
                body
              )}
            </li>
            {i < STEPS.length - 1 && <span aria-hidden="true" className="flex-1 max-w-12 h-px bg-velvet-line" />}
          </React.Fragment>
        );
      })}
    </ol>
  );
}
