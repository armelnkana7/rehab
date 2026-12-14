import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors whitespace-nowrap',
    {
        variants: {
            variant: {
                default: 'border-transparent bg-[#2563EB] text-white',
                secondary: 'border-[#60A5FA]/30 bg-[#EFF6FF] text-[#123D73]',
                outline: 'border-slate-200 bg-white text-[#172554]',
                muted: 'border-transparent bg-slate-100 text-[#64748B]',
                success: 'border-green-200 bg-green-50 text-[#16A34A]',
                warning: 'border-amber-200 bg-amber-50 text-amber-700',
                danger: 'border-red-200 bg-red-50 text-[#DC2626]',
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
