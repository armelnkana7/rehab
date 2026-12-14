import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors whitespace-nowrap',
    {
        variants: {
            variant: {
                default: 'border-transparent bg-[#0EA5E9] text-white',
                secondary: 'border-sky-200 bg-[#F0F9FF] text-[#0C4A6E]',
                outline: 'border-sky-200 bg-white text-[#0C4A6E]',
                muted: 'border-transparent bg-slate-100 text-[#64748B]',
                success: 'border-green-200 bg-green-50 text-[#16A34A]',
                warning: 'border-amber-200 bg-amber-50 text-amber-700',
                danger: 'border-rose-200 bg-[#FFF1F2] text-[#E11D48]',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
    return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };
