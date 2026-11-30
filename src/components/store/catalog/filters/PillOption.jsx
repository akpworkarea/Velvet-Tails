// Filter-panel wrapper around OptionPill defaulting to compact size; props: OptionPill props.
import React from 'react';
import OptionPill from '@/components/store/ui/OptionPill';

export default function PillOption({ size = 'sm', ...props }) {
  return <OptionPill size={size} {...props} />;
}
