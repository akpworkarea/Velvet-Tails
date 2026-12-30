// Way back to the upload page from any import opened from "Recent imports". Leaving changes nothing.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function BackLink() {
  return (
    <Link
      to="/admin/products/bulk-import"
      className="mb-2 inline-flex min-h-[44px] items-center gap-2 rounded-console font-bold text-[13px] text-velvet-purple hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/40"
    >
      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
      Back to bulk import
    </Link>
  );
}
