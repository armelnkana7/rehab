import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

type ScaleKey = 'normal' | 'large' | 'xlarge';

const SCALE_MAP: Record<ScaleKey, { label: string; size: string }> = {
    normal: { label: 'A', size: '100%' },
    large: { label: 'A+', size: '112%' },
    xlarge: { label: 'A++', size: '124%' },
};

const STORAGE_KEY = 'cardio_rehab_text_scale';

export function TextSizeToggle({ className }: { className?: string }) {
    const [scale, setScale] = useState<ScaleKey>(() => {
        if (typeof window === 'undefined') {
            return 'normal';
        }
        const saved = window.localStorage.getItem(STORAGE_KEY) as ScaleKey | null;
        return saved && saved in SCALE_MAP ? saved : 'normal';
    });

    useEffect(() => {
        if (typeof document === 'undefined') {
            return;
        }
        document.documentElement.style.fontSize = SCALE_MAP[scale].size;
        window.localStorage.setItem(STORAGE_KEY, scale);
    }, [scale]);

    return (
        <div
            role="group"
            aria-label="Taille du texte"
            className={cn(
                'inline-flex items-center rounded-xl border border-slate-200/80 bg-white/95 p-0.5 shadow-2xs',
                className,
            )}
        >
            {(Object.keys(SCALE_MAP) as ScaleKey[]).map((key) => (
                <button
                    key={key}
                    type="button"
                    onClick={() => setScale(key)}
                    aria-pressed={scale === key}
                    className={cn(
                        'min-h-[34px] min-w-[34px] cursor-pointer rounded-lg px-2 text-xs font-semibold transition-colors',
                        scale === key
                            ? 'bg-[#2563EB] text-white shadow-2xs'
                            : 'text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#123D73]',
                    )}
                >
                    {SCALE_MAP[key].label}
                </button>
            ))}
        </div>
    );
}
