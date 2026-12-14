import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
    label: string;
    href?: string;
}

interface BreadcrumbsProps {
    items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
    if (items.length === 0) {
        return null;
    }

    return (
        <nav aria-label="Fil d'Ariane" className="mb-2 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
            {items.map((item, index) => {
                const isLast = index === items.length - 1;

                return (
                    <span key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
                        {index > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
                        {item.href && !isLast ? (
                            <Link href={item.href} className="transition-colors hover:text-[#2563EB]">
                                {item.label}
                            </Link>
                        ) : (
                            <span className={isLast ? 'font-medium text-[#172554]' : undefined}>{item.label}</span>
                        )}
                    </span>
                );
            })}
        </nav>
    );
}
