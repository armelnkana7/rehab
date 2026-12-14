import { Calendar } from 'lucide-react';
import type * as React from 'react';
import { cn } from '@/lib/utils';

interface DatePickerProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
    label?: string;
    error?: string;
}

export function DatePicker({ className, label, error, id, ...props }: DatePickerProps) {
    return (
        <div className="space-y-1.5">
            {label && (
                <label htmlFor={id} className="block text-sm font-medium text-[#172554]">
                    {label}
                </label>
            )}
            <div className="relative">
                <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                    id={id}
                    type="date"
                    className={cn(
                        'flex min-h-[44px] w-full rounded-xl border border-slate-300 bg-white py-2 pl-10 pr-3.5 text-base text-[#172554] shadow-2xs transition-colors focus-visible:border-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/20 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm',
                        error && 'border-[#DC2626]',
                        className,
                    )}
                    {...props}
                />
            </div>
            {error && <p className="text-xs text-[#DC2626]">{error}</p>}
        </div>
    );
}
