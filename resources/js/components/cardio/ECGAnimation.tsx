import { motion, useReducedMotion } from 'framer-motion';
import { useId } from 'react';
import { cn } from '@/lib/utils';

export interface ECGAnimationProps {
    height?: number;
    variant?: 'brand' | 'light' | 'subtle';
    speed?: 'slow' | 'normal';
    className?: string;
}

const ECG_SEGMENT =
    'M 0 32 L 32 32 L 40 28 L 48 32 L 60 32 L 66 37 L 74 10 L 82 52 L 89 27 L 96 32 L 116 32 L 126 24 L 138 32 L 200 32';

/**
 * Animation décorative d'identité visuelle Cardio Rehab.
 * Ne représente jamais une mesure ECG réelle du patient.
 */
export function ECGAnimation({
    height = 44,
    variant = 'brand',
    speed = 'normal',
    className,
}: ECGAnimationProps) {
    const prefersReducedMotion = useReducedMotion();
    const gradientId = useId();
    const glowId = useId();

    const duration = speed === 'slow' ? 5.5 : 3.4;

    const colors =
        variant === 'light'
            ? { start: 'rgba(255,255,255,0.25)', mid: '#FFFFFF', end: '#FDA4AF' }
            : variant === 'subtle'
              ? { start: 'rgba(14,165,233,0.16)', mid: 'rgba(225,29,72,0.55)', end: 'rgba(56,189,248,0.55)' }
              : { start: 'rgba(14,165,233,0.22)', mid: '#E11D48', end: '#38BDF8' };

    return (
        <div
            aria-hidden="true"
            className={cn('relative w-full overflow-hidden select-none', className)}
            style={{ height }}
        >
            <svg
                viewBox="0 0 400 64"
                preserveAspectRatio="none"
                className="h-full w-full"
                fill="none"
            >
                <defs>
                    <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={colors.start} />
                        <stop offset="45%" stopColor={colors.mid} />
                        <stop offset="85%" stopColor={colors.end} />
                        <stop offset="100%" stopColor={colors.start} />
                    </linearGradient>
                    <filter id={glowId} x="-10%" y="-30%" width="120%" height="160%">
                        <feGaussianBlur stdDeviation="1.8" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                <motion.g
                    animate={prefersReducedMotion ? undefined : { x: [0, -200] }}
                    transition={{
                        duration,
                        repeat: Infinity,
                        ease: 'linear',
                    }}
                    filter={`url(#${glowId})`}
                >
                    <path
                        d={ECG_SEGMENT}
                        stroke={`url(#${gradientId})`}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <path
                        d={ECG_SEGMENT}
                        transform="translate(200, 0)"
                        stroke={`url(#${gradientId})`}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <path
                        d={ECG_SEGMENT}
                        transform="translate(400, 0)"
                        stroke={`url(#${gradientId})`}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </motion.g>
            </svg>
        </div>
    );
}
