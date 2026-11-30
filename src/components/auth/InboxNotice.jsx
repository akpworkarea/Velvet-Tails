// Post-registration "Check your inbox" view for Register; props: { email, message }.
import React from 'react';
import { MailCheck } from 'lucide-react';
import ResendVerification from './ResendVerification';

export default function InboxNotice({ email, message }) {
  return (
    <div className="space-y-5 text-center lg:text-left">
      <span
        aria-hidden="true"
        className="mx-auto lg:mx-0 w-16 h-16 rounded-full bg-velvet-lavender-deep border-3 border-velvet-plum text-velvet-plum flex items-center justify-center"
      >
        <MailCheck className="w-7 h-7" strokeWidth={2.25} />
      </span>
      <p className="text-sm md:text-base text-velvet-muted leading-relaxed">
        {message || 'We’ve sent a verification link to'}{' '}
        <span className="font-bold text-velvet-plum break-all">{email}</span>. Open it to activate your
        account. It may take a minute, and check your spam folder too.
      </p>
      <ResendVerification email={email} />
    </div>
  );
}
