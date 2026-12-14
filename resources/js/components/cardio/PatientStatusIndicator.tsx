import { PulseIndicator } from '@/components/cardio/PulseIndicator';
import { cn } from '@/lib/utils';

export interface PatientStatusIndicatorProps {
    status: 'active' | 'paused' | 'completed' | 'archived' | 'attention' | 'critical' | string;
    label?: string;
    className?: string;
}

const configMap: Record<
    string,
    { label: string; tone: 'blue' | 'green' | 'amber' | 'red'; pill: string; pulse: boolean }
> = {
    active: {
        label: 'Actif',
        tone: 'green',
        pill: 'border-green-200 bg-green-50 text-green-800',
        pulse: true,
    },
    attention: {
        label: 'À surveiller',
        tone: 'amber',
        pill: 'border-amber-200 bg-amber-50 text-amber-800',
        pulse: true,
    },
    critical: {
        label: 'Prioritaire',
        tone: 'red',
        pill: 'border-red-200 bg-red-50 text-red-800',
        pulse: true,
    },
    paused: {
        label: 'En pause',
        tone: 'amber',
        pill: 'border-amber-200 bg-amber-50/70 text-amber-800',
        pulse: false,
    },
    completed: {
        label: 'Terminé',
        tone: 'blue',
        pill: 'border-[#60A5FA]/40 bg-[#EFF6FF] text-[#123D73]',
        pulse: false,
    },
    archived: {
        label: 'Archivé',
        tone: 'blue',
        pill: 'border-slate-200 bg-slate-100 text-[#64748B]',
        pulse: false,
    },
};

export function PatientStatusIndicator({ status, label, className }: PatientStatusIndicatorProps) {
    const config = configMap[status] ?? configMap.active;

    return (
        <span
            className={cn(
                'inline-flex items-center gap-2 rounded-full border px-2.5 py-0.5 text-xs font-medium',
                config.pill,
                className,
            )}
        >
            <PulseIndicator tone={config.tone} active={config.pulse} />
            <span>{label ?? config.label}</span>
        </span>
    );
}
