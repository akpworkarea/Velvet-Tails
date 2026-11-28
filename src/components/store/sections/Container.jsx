// Page gutter wrapper enforcing 1200px max width and responsive padding; props: { as = 'section', className = '', children, ...rest }.
import React from 'react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function Container({ as = 'section', className = '', children, ...rest }) {
  const Tag = as;
  return (
    <Tag className={cn(recipes.container, className)} {...rest}>
      {children}
    </Tag>
  );
}
