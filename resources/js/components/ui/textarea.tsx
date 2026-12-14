import type * as React from 'react';
import { cn } from '@/lib/utils';

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return (
        <textarea
            data-slot="textarea"
            className={cn(
                'flex min-h-[96px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-[#172554] shadow-2xs transition-colors placeholder:text-[#64748B]/80 focus-visible:border-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 sm:text-sm',
                className,
            )}
            {...props}
        />
    );
}
