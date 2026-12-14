import { motion, useReducedMotion } from 'framer-motion';
import type * as React from 'react';
import { AnimatedCounter } from '@/components/cardio/AnimatedCounter';
import { CARDIO_EASE } from '@/components/cardio/motion-presets';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface HealthMetricCardProps {
    title: string;
    value: number | string;
    unit?: string;
    decimals?: number;
    subtitle?: string;
    icon: React.ReactNode;
    accent?: 'blue' | 'cyan' | 'green' | 'amber' | 'red';
    badge?: {
        label: string;
        variant?: 'default' | 'secondary' | 'success' | 'warning' | 'danger' | 'muted';
    };
    delay?: number;
    className?: string;
}

const accentStyles: Record<
    NonNullable<HealthMetricCardProps['accent']>,
    { rail: string; iconBg: string; glow: string }
> = {
    blue: {
        rail: 'from-[#123D73] to-[#2563EB]',
        iconBg: 'bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-[#2563EB] ring-1 ring-[#60A5FA]/30',
        glow: 'group-hover:shadow-[0_12px_28px_-10px_rgba(37,99,235,0.2)]',
    },
    cyan: {
        rail: 'from-[#2563EB] to-[#38BDF8]',
        iconBg: 'bg-gradient-to-br from-[#E0F2FE] to-[#EFF6FF] text-[#0284C7] ring-1 ring-[#38BDF8]/30',
        glow: 'group-hover:shadow-[0_12px_28px_-10px_rgba(56,189,248,0.24)]',
    },
    green: {
        rail: 'from-[#16A34A] to-[#4ADE80]',
        iconBg: 'bg-gradient-to-br from-green-50 to-emerald-100/70 text-[#16A34A] ring-1 ring-green-200',
        glow: 'group-hover:shadow-[0_12px_28px_-10px_rgba(22,163,74,0.18)]',
    },
    amber: {
        rail: 'from-[#F59E0B] to-[#FBBF24]',
        iconBg: 'bg-gradient-to-br from-amber-50 to-orange-100/70 text-[#D97706] ring-1 ring-amber-200',
        glow: 'group-hover:shadow-[0_12px_28px_-10px_rgba(245,158,11,0.18)]',
    },
    red: {
        rail: 'from-[#DC2626] to-[#F87171]',
        iconBg: 'bg-gradient-to-br from-red-50 to-rose-100/70 text-[#DC2626] ring-1 ring-red-200',
        glow: 'group-hover:shadow-[0_12px_28px_-10px_rgba(220,38,38,0.18)]',
    },
};

export function HealthMetricCard({
    title,
    value,
    unit,
    decimals = 0,
    subtitle,
    icon,
    accent = 'blue',
    badge,
    delay = 0,
    className,
}: HealthMetricCardProps) {
    const prefersReducedMotion = useReducedMotion();
    const style = accentStyles[accent];

    return (
        <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay, ease: CARDIO_EASE }}
            whileHover={prefersReducedMotion ? undefined : { y: -2 }}
            className={cn(
                'group cr-card-surface relative overflow-hidden rounded-2xl p-5',
                style.glow,
                className,
            )}
        >
            <div className={cn('absolute inset-x-0 top-0 h-1 bg-gradient-to-r', style.rail)} />

            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">{title}</p>
                    <div className="mt-2.5 flex items-baseline gap-1.5">
                        <span className="text-2xl font-bold tracking-tight text-[#172554] sm:text-3xl">
                            {typeof value === 'number' ? (
                                <AnimatedCounter value={value} decimals={decimals} />
                            ) : (
                                value
                            )}
                        </span>
                        {unit && <span className="text-sm font-medium text-[#64748B]">{unit}</span>}
                    </div>
                </div>

                <div
                    className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105',
                        style.iconBg,
                    )}
                >
                    {icon}
                </div>
            </div>

            {(subtitle || badge) && (
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100/90 pt-3">
                    {subtitle && <p className="text-xs text-[#64748B]">{subtitle}</p>}
                    {badge && <Badge variant={badge.variant ?? 'secondary'}>{badge.label}</Badge>}
                </div>
            )}
        </motion.div>
    );
}
