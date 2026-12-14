import { motion, useReducedMotion } from 'framer-motion';
import { useId } from 'react';
import { CARDIO_EASE } from '@/components/cardio/motion-presets';
import { cn } from '@/lib/utils';

export interface CardioProgressProps {
    value: number;
    size?: number;
    strokeWidth?: number;
    label?: string;
    sublabel?: string;
    tone?: 'brand' | 'light' | 'success';
    className?: string;
}

export function CardioProgress({
    value,
    size = 132,
    strokeWidth = 10,
    label,
    sublabel,
    tone = 'brand',
    className,
}: CardioProgressProps) {
    const prefersReducedMotion = useReducedMotion();
    const gradientId = useId();
    const safeValue = Math.min(100, Math.max(0, Math.round(value)));
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (safeValue / 100) * circumference;

    const stops =
        tone === 'light'
            ? ['#FFFFFF', '#7DD3FC']
            : tone === 'success'
              ? ['#16A34A', '#4ADE80']
              : ['#2563EB', '#38BDF8'];

    const trackColor = tone === 'light' ? 'rgba(255, 255, 255, 0.2)' : '#E2E8F0';
    const textColor = tone === 'light' ? 'text-white' : 'text-[#123D73]';
    const subTextColor = tone === 'light' ? 'text-blue-100' : 'text-[#64748B]';

    return (
        <div
            className={cn('relative inline-flex items-center justify-center', className)}
            style={{ width: size, height: size }}
        >
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
                <defs>
                    <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={stops[0]} />
                        <stop offset="100%" stopColor={stops[1]} />
                    </linearGradient>
                </defs>

                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={trackColor}
                    strokeWidth={strokeWidth}
                />

                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={`url(#${gradientId})`}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={prefersReducedMotion ? { strokeDashoffset } : { strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 0.9, ease: CARDIO_EASE }}
                />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className={cn('text-2xl font-bold tracking-tight', textColor)}>
                    {label ?? `${safeValue}%`}
                </span>
                {sublabel && <span className={cn('mt-0.5 text-[11px] font-medium', subTextColor)}>{sublabel}</span>}
            </div>
        </div>
    );
}
