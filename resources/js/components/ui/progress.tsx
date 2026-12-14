import { Progress as ProgressPrimitive } from 'radix-ui';
import type * as React from 'react';
import { cn } from '@/lib/utils';

interface ProgressProps extends React.ComponentProps<typeof ProgressPrimitive.Root> {
    indicatorClassName?: string;
}

export function Progress({ className, value = 0, indicatorClassName, ...props }: ProgressProps) {
    const safeValue = Math.min(100, Math.max(0, value ?? 0));

    return (
        <ProgressPrimitive.Root
            data-slot="progress"
            className={cn('relative h-2.5 w-full overflow-hidden rounded-full bg-[#E0F2FE]', className)}
            {...props}
        >
            <ProgressPrimitive.Indicator
                className={cn('h-full w-full flex-1 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#E11D48] transition-all duration-300', indicatorClassName)}
                style={{ transform: `translateX(-${100 - safeValue}%)` }}
            />
        </ProgressPrimitive.Root>
    );
}
