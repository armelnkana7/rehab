import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface PulseIndicatorProps {
    tone?: 'blue' | 'green' | 'amber' | 'red';
    size?: 'sm' | 'md';
    active?: boolean;
    className?: string;
}

const colorMap = {
    blue: { dot: 'bg-[#2563EB]', ring: 'bg-[#60A5FA]' },
    green: { dot: 'bg-[#16A34A]', ring: 'bg-green-400' },
    amber: { dot: 'bg-[#F59E0B]', ring: 'bg-amber-400' },
    red: { dot: 'bg-[#DC2626]', ring: 'bg-red-400' },
};

export function PulseIndicator({
    tone = 'blue',
    size = 'sm',
    active = true,
    className,
}: PulseIndicatorProps) {
    const prefersReducedMotion = useReducedMotion();
    const dim = size === 'sm' ? 'h-2.5 w-2.5' : 'h-3 w-3';

    return (
        <span className={cn('relative inline-flex shrink-0 items-center justify-center', dim, className)}>
            {active && !prefersReducedMotion && (
                <motion.span
                    className={cn('absolute inline-flex h-full w-full rounded-full opacity-60', colorMap[tone].ring)}
                    animate={{ scale: [1, 2.1], opacity: [0.65, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                />
            )}
            <span className={cn('relative inline-flex rounded-full', dim, colorMap[tone].dot)} />
        </span>
    );
}
