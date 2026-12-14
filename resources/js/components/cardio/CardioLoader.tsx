import { motion } from 'framer-motion';
import { AnimatedHeart } from '@/components/cardio/AnimatedHeart';
import { ECGAnimation } from '@/components/cardio/ECGAnimation';
import { cn } from '@/lib/utils';

export interface CardioLoaderProps {
    message?: string;
    progress?: number;
    fullscreen?: boolean;
    className?: string;
}

export function CardioLoader({
    message = 'Préparation de votre espace santé...',
    progress,
    fullscreen = false,
    className,
}: CardioLoaderProps) {
    const hasMeasuredProgress = typeof progress === 'number' && !Number.isNaN(progress);
    const clampedProgress = hasMeasuredProgress ? Math.min(100, Math.max(0, Math.round(progress))) : null;

    return (
        <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={cn(
                'flex flex-col items-center justify-center gap-4 text-center',
                fullscreen
                    ? 'fixed inset-0 z-50 bg-[#F5F8FD]/90 backdrop-blur-md'
                    : 'rounded-2xl border border-slate-200/80 bg-white/90 px-6 py-12 shadow-xs',
                className,
            )}
        >
            <AnimatedHeart size="lg" intensity="prominent" showEcg showHalo />

            <div className="w-48 max-w-full">
                <ECGAnimation height={34} variant="brand" />
            </div>

            <p className="text-sm font-medium text-[#123D73]">{message}</p>

            {clampedProgress !== null && (
                <div className="w-56 max-w-full space-y-1.5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFF6FF]">
                        <motion.div
                            className="h-full rounded-full cr-gradient-electric"
                            initial={{ width: 0 }}
                            animate={{ width: `${clampedProgress}%` }}
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                        />
                    </div>
                    <p className="text-xs font-semibold text-[#2563EB]">{clampedProgress}%</p>
                </div>
            )}
        </motion.div>
    );
}
