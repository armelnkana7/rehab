import { Link } from '@inertiajs/react';
import { motion, useReducedMotion } from 'framer-motion';
import type * as React from 'react';
import { CARDIO_EASE } from '@/components/cardio/motion-presets';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface ActivityTimelineItem {
    id: string | number;
    title: string;
    subtitle?: string;
    timestamp: string;
    href?: string;
    badge?: {
        label: string;
        variant?: 'default' | 'secondary' | 'success' | 'warning' | 'danger' | 'muted' | 'outline';
    };
    tone?: 'blue' | 'green' | 'amber' | 'red';
    icon?: React.ReactNode;
}

export interface ActivityTimelineProps {
    items: ActivityTimelineItem[];
    emptyMessage?: string;
    className?: string;
}

const dotToneClasses: Record<NonNullable<ActivityTimelineItem['tone']>, string> = {
    blue: 'bg-[#2563EB] ring-[#DBEAFE]',
    green: 'bg-[#16A34A] ring-green-100',
    amber: 'bg-[#F59E0B] ring-amber-100',
    red: 'bg-[#DC2626] ring-red-100',
};

export function ActivityTimeline({
    items,
    emptyMessage = 'Aucune activité récente.',
    className,
}: ActivityTimelineProps) {
    const prefersReducedMotion = useReducedMotion();

    if (items.length === 0) {
        return <p className="py-6 text-center text-sm text-[#64748B]">{emptyMessage}</p>;
    }

    return (
        <ol className={cn('relative space-y-4 pl-6 before:absolute before:bottom-2 before:left-[9px] before:top-2 before:w-px before:bg-gradient-to-b before:from-[#60A5FA]/50 before:via-slate-200 before:to-transparent', className)}>
            {items.map((item, idx) => (
                <motion.li
                    key={item.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.25, delay: Math.min(idx * 0.05, 0.3), ease: CARDIO_EASE }}
                    className="relative"
                >
                    <span
                        className={cn(
                            'absolute -left-6 top-1.5 flex h-[18px] w-[18px] items-center justify-center rounded-full ring-4',
                            dotToneClasses[item.tone ?? 'blue'],
                        )}
                    >
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    </span>

                    <div className="flex flex-col justify-between gap-2 rounded-xl border border-slate-100 bg-white/80 p-3.5 transition-colors hover:border-[#60A5FA]/40 hover:bg-[#EFF6FF]/35 sm:flex-row sm:items-center">
                        <div className="min-w-0">
                            {item.href ? (
                                <Link
                                    href={item.href}
                                    className="block truncate text-sm font-semibold text-[#172554] transition-colors hover:text-[#2563EB]"
                                >
                                    {item.title}
                                </Link>
                            ) : (
                                <p className="truncate text-sm font-semibold text-[#172554]">{item.title}</p>
                            )}
                            {item.subtitle && <p className="mt-0.5 truncate text-xs text-[#64748B]">{item.subtitle}</p>}
                            <p className="mt-1 text-[11px] text-slate-400">{item.timestamp}</p>
                        </div>

                        {item.badge && (
                            <Badge variant={item.badge.variant ?? 'secondary'} className="self-start sm:self-center">
                                {item.badge.label}
                            </Badge>
                        )}
                    </div>
                </motion.li>
            ))}
        </ol>
    );
}
