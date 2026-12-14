import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { CARDIO_EASE } from '@/components/cardio/motion-presets';

export interface AnimatedCounterProps {
    value: number;
    decimals?: number;
    prefix?: string;
    suffix?: string;
    duration?: number;
    className?: string;
}

export function AnimatedCounter({
    value,
    decimals = 0,
    prefix = '',
    suffix = '',
    duration = 0.7,
    className,
}: AnimatedCounterProps) {
    const prefersReducedMotion = useReducedMotion();
    const [displayValue, setDisplayValue] = useState<number>(prefersReducedMotion ? value : 0);

    useEffect(() => {
        if (prefersReducedMotion) {
            setDisplayValue(value);
            return;
        }

        const controls = animate(0, value, {
            duration,
            ease: CARDIO_EASE,
            onUpdate: (latest) => setDisplayValue(latest),
            onComplete: () => setDisplayValue(value),
        });

        return () => controls.stop();
    }, [value, duration, prefersReducedMotion]);

    const formatted =
        decimals > 0 ? displayValue.toFixed(decimals) : Math.round(displayValue).toLocaleString('fr-FR');

    return (
        <span className={className}>
            {prefix}
            {formatted}
            {suffix}
        </span>
    );
}
