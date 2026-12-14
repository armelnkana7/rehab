import type * as React from 'react';
import { Breadcrumbs, type BreadcrumbItem } from '@/components/shared/Breadcrumbs';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
    title: string;
    description?: string;
    breadcrumbs?: BreadcrumbItem[];
    actions?: React.ReactNode;
    className?: string;
}

export function PageHeader({ title, description, breadcrumbs, actions, className }: PageHeaderProps) {
    return (
        <div className={cn('mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
            <div className="min-w-0">
                {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
                <h1 className="text-2xl font-bold tracking-tight text-[#172554] sm:text-3xl">{title}</h1>
                {description && <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] sm:text-base">{description}</p>}
            </div>
            {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
        </div>
    );
}
