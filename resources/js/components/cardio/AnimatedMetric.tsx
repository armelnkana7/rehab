import { motion, useReducedMotion } from 'framer-motion';
import { AnimatedCounter } from '@/components/cardio/AnimatedCounter';
import { CARDIO_EASE } from '@/components/cardio/motion-presets';
import { cn } from '@/lib/utils';

export interface AnimatedMetricProps {
    label: string;
    value: number | string;
    unit?: string;
    decimals?: number;
    caption?: string;
    className?: string;
}

export function AnimatedMetric({
    label,
    value,
    unit,
    decimals = 0,
    caption,
    className,
}: AnimatedMetricProps) {
    const prefersReducedMotion = useReducedMotion();

    return (
        <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: CARDIO_EASE }}
            className={cn('min-w-0', className)}
        >
            <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">{label}</p>
            <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tracking-tight text-[#172554] sm:text-3xl">
                    {typeof value === 'number' ? (
                        <AnimatedCounter value={value} decimals={decimals} />
                    ) : (
                        value
                    )}
                </span>
                {unit && <span className="text-sm font-medium text-[#64748B]">{unit}</span>}
            </div>
            {caption && <p className="mt-1 text-xs text-[#64748B]">{caption}</p>}
        </motion.div>
    );
}
