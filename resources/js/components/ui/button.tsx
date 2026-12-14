import { cva, type VariantProps } from 'class-variance-authority';
import { Slot as SlotPrimitive } from 'radix-ui';
import type * as React from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:pointer-events-none [&_svg]:shrink-0',
    {
        variants: {
            variant: {
                default:
                    'bg-gradient-to-r from-[#123D73] via-[#1D4ED8] to-[#2563EB] text-white shadow-[0_6px_16px_-6px_rgba(37,99,235,0.55)] hover:brightness-110 hover:shadow-[0_10px_22px_-6px_rgba(37,99,235,0.65)] active:scale-[0.98]',
                destructive:
                    'bg-[#DC2626] text-white shadow-xs hover:bg-red-700 hover:shadow-md active:scale-[0.98]',
                outline:
                    'border border-slate-200/90 bg-white/95 text-[#172554] shadow-2xs hover:border-[#60A5FA]/60 hover:bg-[#EFF6FF]/70 hover:text-[#123D73] active:scale-[0.98]',
                secondary:
                    'bg-[#EFF6FF] text-[#123D73] hover:bg-[#DBEAFE] active:scale-[0.98]',
                ghost: 'text-[#172554] hover:bg-[#EFF6FF] hover:text-[#123D73] active:scale-[0.98]',
                link: 'text-[#2563EB] underline-offset-4 hover:underline',
                success:
                    'bg-gradient-to-r from-[#15803D] to-[#16A34A] text-white shadow-[0_6px_16px_-6px_rgba(22,163,74,0.5)] hover:brightness-110 active:scale-[0.98]',
            },
            size: {
                default: 'min-h-[44px] px-4 py-2.5',
                sm: 'min-h-[36px] rounded-lg px-3 py-1.5 text-xs',
                lg: 'min-h-[48px] rounded-xl px-6 py-3 text-base',
                icon: 'h-11 w-11',
                'icon-sm': 'h-9 w-9 rounded-lg',
            },
        },
        defaultVariants: {
            variant: 'default',
            size: 'default',
        },
    },
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
        VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
    const Comp = asChild ? SlotPrimitive.Root : 'button';

    return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { buttonVariants };
