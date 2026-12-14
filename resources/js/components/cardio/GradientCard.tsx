import { motion, useReducedMotion } from 'framer-motion';
import type * as React from 'react';
import { ECGAnimation } from '@/components/cardio/ECGAnimation';
import { CARDIO_EASE } from '@/components/cardio/motion-presets';
import { cn } from '@/lib/utils';

export interface GradientCardProps {
    variant?: 'hero' | 'electric' | 'soft';
    showEcg?: boolean;
    children: React.ReactNode;
    className?: string;
}

export function GradientCard({
    variant = 'hero',
    showEcg = false,
    children,
    className,
}: GradientCardProps) {
    const prefersReducedMotion = useReducedMotion();

    const variantClasses =
        variant === 'hero'
            ? 'cr-gradient-hero text-white shadow-[0_14px_34px_-12px_rgba(18,61,115,0.45)]'
            : variant === 'electric'
              ? 'cr-gradient-electric text-white shadow-[0_14px_32px_-12px_rgba(37,99,235,0.42)]'
              : 'cr-gradient-soft text-[#172554] border border-[#60A5FA]/35 shadow-xs';

    return (
        <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: CARDIO_EASE }}
            className={cn('relative overflow-hidden rounded-2xl p-6 sm:p-7', variantClasses, className)}
        >
            {/* Halo décoratif subtil */}
            <div
                aria-hidden="true"
                className={cn(
                    'pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full blur-2xl',
                    variant === 'soft' ? 'bg-[#60A5FA]/20' : 'bg-[#38BDF8]/25',
                )}
            />
            {variant !== 'soft' && (
                <div aria-hidden="true" className="cr-dot-pattern pointer-events-none absolute inset-0 opacity-35" />
            )}

            <div className="relative z-10">{children}</div>

            {showEcg && (
                <div className="pointer-events-none relative z-10 mt-4 opacity-50">
                    <ECGAnimation height={28} variant={variant === 'soft' ? 'subtle' : 'light'} speed="slow" />
                </div>
            )}
        </motion.div>
    );
}
