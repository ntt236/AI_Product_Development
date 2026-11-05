import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'bg-blue-50 text-[#2563EB] border border-blue-200/80',
        secondary:
          'bg-slate-100 text-slate-700 border border-slate-200/80',
        success:
          'bg-[#ECFDF5] text-[#059669] border border-emerald-200/80',
        warning:
          'bg-[#FFF7ED] text-[#EA580C] border border-orange-200/80',
        info:
          'bg-indigo-50 text-indigo-700 border border-indigo-200/80',
        destructive:
          'bg-red-50 text-red-700 border border-red-200/80',
        outline:
          'border border-slate-300 text-slate-700 bg-white',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
