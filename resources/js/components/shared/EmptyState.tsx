import type * as React from "react";
import { Card } from "@/components/ui/card";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
    icon?: React.ReactNode;
    title: string;
    description: string;
    action?: React.ReactNode;
    className?: string;
}

export function EmptyState({
    icon,
    title,
    description,
    action,
    className,
}: EmptyStateProps) {
    const { t } = useTranslation();

    return (
        <Card
            className={cn(
                "flex flex-col items-center justify-center px-6 py-12 text-center",
                className,
            )}
        >
            {icon && (
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB]">
                    {icon}
                </div>
            )}
            <h3 className="text-base font-semibold text-[#172554] sm:text-lg">
                {t(title)}
            </h3>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#64748B]">
                {t(description)}
            </p>
            {action && <div className="mt-5">{action}</div>}
        </Card>
    );
}
