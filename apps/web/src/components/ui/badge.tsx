import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva('inline-flex rounded-full px-3 py-1 text-xs font-semibold', {
  variants: {
    variant: {
      neutral: 'bg-light text-ink',
      info: 'bg-navy-soft text-navy',
      warning: 'bg-orange/15 text-orange-dark',
      success: 'bg-success/10 text-success',
      danger: 'bg-destructive/10 text-destructive',
    },
  },
  defaultVariants: { variant: 'neutral' },
});

export function Badge({
  className,
  variant,
  ...props
}: ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
