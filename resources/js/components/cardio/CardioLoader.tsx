import { motion, useReducedMotion } from "framer-motion";
import { AnimatedHeart } from "@/components/cardio/AnimatedHeart";
import { ECGAnimation } from "@/components/cardio/ECGAnimation";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export interface CardioLoaderProps {
    message?: string;
    progress?: number;
    fullscreen?: boolean;
    className?: string;
}

export function CardioLoader({
    message,
    progress,
    fullscreen = false,
    className,
}: CardioLoaderProps) {
    const { t } = useTranslation();
    const prefersReducedMotion = useReducedMotion();
    const displayMessage = message ?? t("common.loading");
    const hasMeasuredProgress =
        typeof progress === "number" && !Number.isNaN(progress);
    const clampedProgress = hasMeasuredProgress
        ? Math.min(100, Math.max(0, Math.round(progress)))
        : null;

    return (
        <motion.div
            role="status"
            aria-live="polite"
            aria-busy="true"
            data-slot="cardio-loader"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={
                prefersReducedMotion ? undefined : { opacity: 0, scale: 0.99 }
            }
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            className={cn(
                "flex flex-col items-center justify-center gap-4 text-center",
                fullscreen
                    ? "fixed inset-0 z-50 bg-[#F4F9FF]/92 backdrop-blur-md"
                    : "rounded-2xl border border-slate-200/80 bg-white/95 px-6 py-12 shadow-xs",
                className,
            )}
        >
            <div
                className={cn(
                    "flex w-full max-w-sm flex-col items-center gap-4",
                    fullscreen && "cr-loader-panel rounded-3xl px-8 py-8",
                )}
            >
                <AnimatedHeart
                    size="lg"
                    intensity="prominent"
                    showEcg
                    showHalo
                />

                <div className="w-48 max-w-full">
                    <ECGAnimation height={34} variant="brand" />
                </div>

                <p className="text-sm font-medium text-[#0C4A6E]">
                    {displayMessage}
                </p>

                {clampedProgress !== null && (
                    <div className="w-56 max-w-full space-y-1.5">
                        <div
                            role="progressbar"
                            aria-label={displayMessage}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={clampedProgress}
                            className="h-2 w-full overflow-hidden rounded-full bg-[#E0F2FE]"
                        >
                            <motion.div
                                className="h-full rounded-full cr-gradient-electric"
                                initial={
                                    prefersReducedMotion ? false : { width: 0 }
                                }
                                animate={{ width: `${clampedProgress}%` }}
                                transition={{
                                    duration: prefersReducedMotion ? 0 : 0.3,
                                    ease: "easeOut",
                                }}
                            />
                        </div>
                        <p className="text-xs font-semibold text-[#0EA5E9]">
                            {clampedProgress}%
                        </p>
                    </div>
                )}
            </div>
        </motion.div>
    );
}
