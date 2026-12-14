import { motion, useReducedMotion } from 'framer-motion';
import { useId } from 'react';
import { cn } from '@/lib/utils';

export interface AnimatedHeartProps {
    size?: 'sm' | 'md' | 'lg' | 'xl';
    intensity?: 'minimal' | 'subtle' | 'prominent';
    variant?: 'brand' | 'light' | 'electric';
    showEcg?: boolean;
    showHalo?: boolean;
    className?: string;
}

const sizeMap: Record<NonNullable<AnimatedHeartProps['size']>, number> = {
    sm: 28,
    md: 42,
    lg: 64,
    xl: 88,
};

export function AnimatedHeart({
    size = 'md',
    intensity = 'subtle',
    variant = 'brand',
    showEcg = true,
    showHalo = true,
    className,
}: AnimatedHeartProps) {
    const prefersReducedMotion = useReducedMotion();
    const gradientId = useId();
    const px = sizeMap[size];

    const beatScale =
        intensity === 'prominent'
            ? [1, 1.09, 1, 1.055, 1, 1]
            : intensity === 'subtle'
              ? [1, 1.055, 1, 1.03, 1, 1]
              : [1, 1.025, 1, 1, 1, 1];

    const beatDuration = intensity === 'prominent' ? 1.5 : intensity === 'subtle' ? 1.85 : 2.4;

    // Cœur rouge cardiaque emblématique (ou blanc pur sur fond bleu clair)
    const gradientStops =
        variant === 'light'
            ? ['#FFFFFF', '#FFE4E6']
            : variant === 'electric'
              ? ['#F43F5E', '#E11D48']
              : ['#E11D48', '#FB7185'];

    const haloColor =
        variant === 'light' ? 'rgba(255, 228, 230, 0.45)' : 'rgba(225, 29, 72, 0.28)';

    const ecgStroke = variant === 'light' ? '#E11D48' : '#FFFFFF';

    return (
        <div
            aria-hidden="true"
            className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
            style={{ width: px, height: px }}
        >
            {showHalo && !prefersReducedMotion && intensity !== 'minimal' && (
                <motion.span
                    className="pointer-events-none absolute inset-0 rounded-full"
                    style={{
                        background: `radial-gradient(circle, ${haloColor} 0%, transparent 72%)`,
                    }}
                    animate={{
                        scale: intensity === 'prominent' ? [0.95, 1.38, 1.02] : [0.96, 1.22, 1.0],
                        opacity: intensity === 'prominent' ? [0.45, 0.85, 0.35] : [0.25, 0.55, 0.25],
                    }}
                    transition={{
                        duration: beatDuration,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                />
            )}

            <motion.svg
                width={px}
                height={px}
                viewBox="0 0 64 64"
                fill="none"
                className="relative z-10 drop-shadow-[0_4px_12px_rgba(225,29,72,0.28)]"
                animate={prefersReducedMotion ? undefined : { scale: beatScale }}
                transition={{
                    duration: beatDuration,
                    times: [0, 0.14, 0.28, 0.4, 0.56, 1],
                    repeat: Infinity,
                    ease: 'easeInOut',
                }}
            >
                <defs>
                    <linearGradient id={gradientId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor={gradientStops[0]} />
                        <stop offset="100%" stopColor={gradientStops[1]} />
                    </linearGradient>
                </defs>

                <path
                    d="M32 54.5C32 54.5 9.5 41.2 9.5 23.8C9.5 15.8 15.6 10 22.8 10C27.2 10 30.6 12.2 32 15.2C33.4 12.2 36.8 10 41.2 10C48.4 10 54.5 15.8 54.5 23.8C54.5 41.2 32 54.5 32 54.5Z"
                    fill={`url(#${gradientId})`}
                />

                {showEcg && (
                    <motion.path
                        d="M15 32.5H23.5L26.8 25.5L30.5 39.5L34.5 22L38.2 35.5L41 32.5H49"
                        stroke={ecgStroke}
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={prefersReducedMotion ? false : { pathLength: 0.75, opacity: 0.9 }}
                        animate={
                            prefersReducedMotion
                                ? undefined
                                : {
                                      pathLength: [0.65, 1, 0.85, 1],
                                      opacity: [0.75, 1, 0.85, 1],
                                  }
                        }
                        transition={{
                            duration: beatDuration,
                            repeat: Infinity,
                            ease: 'easeInOut',
                        }}
                    />
                )}
            </motion.svg>
        </div>
    );
}
