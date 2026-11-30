// Filter-panel wrapper around OptionSwatch defaulting to compact size; props: OptionSwatch props.
import React from 'react';
import OptionSwatch from '@/components/store/ui/OptionSwatch';

export default function SwatchOption({ size = 'sm', ...props }) {
  return <OptionSwatch size={size} {...props} />;
}
