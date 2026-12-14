import { motion, useReducedMotion } from 'framer-motion';
import type * as React from 'react';
import { CARDIO_EASE } from '@/components/cardio/motion-presets';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface ChartCardProps {
    title: string;
    description?: string;
    action?: React.ReactNode;
    loading?: boolean;
    isEmpty?: boolean;
    emptyMessage?: string;
    heightClassName?: string;
    className?: string;
    children: React.ReactNode;
}

export function ChartCard({
    title,
    description,
    action,
    loading = false,
    isEmpty = false,
    emptyMessage = 'Pas encore assez de données pour afficher ce graphique.',
    heightClassName = 'h-64 sm:h-72',
    className,
    children,
}: ChartCardProps) {
    const prefersReducedMotion = useReducedMotion();

    return (
        <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: CARDIO_EASE }}
            className={className}
        >
            <Card className="overflow-hidden">
                <CardHeader className="flex flex-row items-start justify-between gap-3 border-b border-slate-100/80 pb-4">
                    <div className="min-w-0">
                        <CardTitle>{title}</CardTitle>
                        {description && <CardDescription className="mt-1">{description}</CardDescription>}
                    </div>
                    {action && <div className="shrink-0">{action}</div>}
                </CardHeader>
                <CardContent className="pt-5">
                    {loading ? (
                        <Skeleton className={cn('w-full rounded-xl', heightClassName)} />
                    ) : isEmpty ? (
                        <div
                            className={cn(
                                'flex items-center justify-center rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] px-4 text-center text-sm text-[#64748B]',
                                heightClassName,
                            )}
                        >
                            {emptyMessage}
                        </div>
                    ) : (
                        <div className={cn('w-full min-w-0', heightClassName)}>{children}</div>
                    )}
                </CardContent>
            </Card>
        </motion.div>
    );
}
