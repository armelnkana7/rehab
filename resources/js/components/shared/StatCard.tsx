import { motion, useReducedMotion } from 'framer-motion';
import type * as React from 'react';
import { AnimatedCounter } from '@/components/cardio/AnimatedCounter';
import { CARDIO_EASE } from '@/components/cardio/motion-presets';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    icon?: React.ReactNode;
    badge?: {
        label: string;
        variant?: 'default' | 'secondary' | 'success' | 'warning' | 'danger' | 'muted';
    };
    tone?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
    className?: string;
}

const iconToneClasses: Record<NonNullable<StatCardProps['tone']>, string> = {
    default: 'bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-[#2563EB] ring-1 ring-[#60A5FA]/30',
    primary: 'cr-gradient-electric text-white shadow-sm',
    success: 'bg-gradient-to-br from-green-50 to-emerald-100/70 text-[#16A34A] ring-1 ring-green-200',
    warning: 'bg-gradient-to-br from-amber-50 to-orange-100/70 text-[#D97706] ring-1 ring-amber-200',
    danger: 'bg-gradient-to-br from-red-50 to-rose-100/70 text-[#DC2626] ring-1 ring-red-200',
};

export function StatCard({ title, value, subtitle, icon, badge, tone = 'default', className }: StatCardProps) {
    const prefersReducedMotion = useReducedMotion();

    return (
        <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={prefersReducedMotion ? undefined : { y: -2 }}
            transition={{ duration: 0.26, ease: CARDIO_EASE }}
        >
            <Card className={cn('group p-5', className)}>
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">{title}</p>
                        <p className="mt-2 text-2xl font-bold tracking-tight text-[#172554] sm:text-3xl">
                            {typeof value === 'number' ? <AnimatedCounter value={value} /> : value}
                        </p>
                    </div>
                    {icon && (
                        <div
                            className={cn(
                                'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105',
                                iconToneClasses[tone],
                            )}
                        >
                            {icon}
                        </div>
                    )}
                </div>

                {(subtitle || badge) && (
                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100/90 pt-3">
                        {subtitle && <p className="text-xs text-[#64748B]">{subtitle}</p>}
                        {badge && <Badge variant={badge.variant ?? 'secondary'}>{badge.label}</Badge>}
                    </div>
                )}
            </Card>
        </motion.div>
    );
}
