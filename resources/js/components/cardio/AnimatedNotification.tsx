import { Link } from '@inertiajs/react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { CARDIO_EASE } from '@/components/cardio/motion-presets';
import { PulseIndicator } from '@/components/cardio/PulseIndicator';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface AnimatedNotificationProps {
    title: string;
    message: string;
    timestamp: string;
    unread?: boolean;
    priority?: 'critical' | 'high' | 'medium' | 'info' | string;
    actionUrl?: string | null;
    actionLabel?: string;
    index?: number;
}

export function AnimatedNotification({
    title,
    message,
    timestamp,
    unread = false,
    priority = 'info',
    actionUrl,
    actionLabel = 'Consulter',
    index = 0,
}: AnimatedNotificationProps) {
    const prefersReducedMotion = useReducedMotion();

    const tone =
        priority === 'critical' ? 'red' : priority === 'high' ? 'amber' : 'blue';

    return (
        <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.24), ease: CARDIO_EASE }}
            className={cn(
                'relative flex flex-col justify-between gap-3 rounded-xl border p-4 transition-all sm:flex-row sm:items-center',
                unread
                    ? 'border-[#60A5FA]/50 bg-gradient-to-r from-[#EFF6FF]/70 to-white shadow-2xs'
                    : 'border-slate-200/70 bg-white hover:border-slate-300',
            )}
        >
            {unread && (
                <span className="absolute inset-y-3 left-0 w-1 rounded-r-full bg-gradient-to-b from-[#2563EB] to-[#38BDF8]" />
            )}

            <div className="min-w-0 pl-1">
                <div className="flex flex-wrap items-center gap-2">
                    {unread && <PulseIndicator tone={tone} />}
                    <p className="text-sm font-semibold text-[#172554]">{title}</p>
                    {unread && <Badge variant="default">Nouveau</Badge>}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[#64748B]">{message}</p>
                <p className="mt-1.5 text-xs text-slate-400">{timestamp}</p>
            </div>

            {actionUrl && (
                <Button asChild variant="outline" size="sm" className="shrink-0 self-start sm:self-center">
                    <Link href={actionUrl}>
                        {actionLabel}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                </Button>
            )}
        </motion.div>
    );
}
