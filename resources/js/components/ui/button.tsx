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
                    'bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] text-white shadow-[0_6px_16px_-6px_rgba(14,165,233,0.55)] hover:brightness-105 hover:shadow-[0_10px_22px_-6px_rgba(14,165,233,0.65)] active:scale-[0.98]',
                destructive:
                    'bg-gradient-to-r from-[#BE123C] to-[#E11D48] text-white shadow-[0_6px_16px_-6px_rgba(225,29,72,0.5)] hover:brightness-110 active:scale-[0.98]',
                outline:
                    'border border-sky-200/90 bg-white/95 text-[#0C4A6E] shadow-2xs hover:border-[#38BDF8] hover:bg-[#F0F9FF] hover:text-[#0284C7] active:scale-[0.98]',
                secondary:
                    'bg-[#E0F2FE] text-[#0C4A6E] hover:bg-sky-200/80 active:scale-[0.98]',
                ghost: 'text-[#0C4A6E] hover:bg-[#F0F9FF] hover:text-[#0284C7] active:scale-[0.98]',
                link: 'text-[#0EA5E9] underline-offset-4 hover:underline',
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
