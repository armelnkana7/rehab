import { cn } from '@/lib/utils';

interface BorgScaleSelectorProps {
    value: number;
    onChange: (value: number) => void;
    disabled?: boolean;
}

const BORG_LEVELS = [
    { score: 6, label: 'Aucun effort', zone: 'light' },
    { score: 7, label: 'Extrêmement léger', zone: 'light' },
    { score: 9, label: 'Très léger', zone: 'light' },
    { score: 11, label: 'Léger', zone: 'optimal' },
    { score: 12, label: 'Modéré (Idéal)', zone: 'optimal' },
    { score: 13, label: 'Un peu difficile (Idéal)', zone: 'optimal' },
    { score: 14, label: 'Soutenu', zone: 'optimal' },
    { score: 15, label: 'Difficile', zone: 'warning' },
    { score: 17, label: 'Très difficile', zone: 'danger' },
    { score: 19, label: 'Extrêmement difficile', zone: 'danger' },
    { score: 20, label: 'Effort maximal', zone: 'danger' },
] as const;

const zoneStyles = {
    light: {
        active: 'border-[#60A5FA] bg-[#EFF6FF] text-[#123D73] ring-2 ring-[#60A5FA]/40',
        idle: 'border-slate-200 bg-white text-[#172554] hover:border-[#60A5FA]',
    },
    optimal: {
        active: 'border-[#16A34A] bg-green-50 text-green-900 ring-2 ring-green-500/30',
        idle: 'border-slate-200 bg-white text-[#172554] hover:border-green-400',
    },
    warning: {
        active: 'border-[#F59E0B] bg-amber-50 text-amber-900 ring-2 ring-amber-400/40',
        idle: 'border-slate-200 bg-white text-[#172554] hover:border-amber-400',
    },
    danger: {
        active: 'border-[#DC2626] bg-red-50 text-red-900 ring-2 ring-red-500/30',
        idle: 'border-slate-200 bg-white text-[#172554] hover:border-red-400',
    },
};

export function BorgScaleSelector({ value, onChange, disabled = false }: BorgScaleSelectorProps) {
    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                <span>Échelle de Borg (6 à 20)</span>
                <span className="font-medium text-[#16A34A]">Zone cible habituelle : 11 – 14</span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {BORG_LEVELS.map((item) => {
                    const isSelected = value === item.score;
                    const style = isSelected ? zoneStyles[item.zone].active : zoneStyles[item.zone].idle;

                    return (
                        <button
                            key={item.score}
                            type="button"
                            disabled={disabled}
                            onClick={() => onChange(item.score)}
                            className={cn(
                                'flex min-h-[56px] cursor-pointer flex-col items-start justify-center rounded-xl border p-3 text-left transition-all disabled:cursor-not-allowed disabled:opacity-50',
                                style,
                            )}
                        >
                            <span className="text-lg font-bold leading-none">{item.score}</span>
                            <span className="mt-1 text-xs leading-tight opacity-90">{item.label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
