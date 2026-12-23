import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/lib/utils";

const alertVariants = cva(
    "relative flex w-full gap-3 rounded-xl border p-4 text-sm [&>svg]:mt-0.5 [&>svg]:h-4 [&>svg]:w-4 [&>svg]:shrink-0",
    {
        variants: {
            variant: {
                default:
                    "border-border bg-card text-card-foreground [&>svg]:text-primary",
                info: "border-[#60A5FA]/40 bg-[#EFF6FF] text-[#123D73] [&>svg]:text-[#2563EB]",
                success:
                    "border-green-200 bg-green-50 text-green-900 [&>svg]:text-[#16A34A]",
                warning:
                    "border-amber-200 bg-amber-50 text-amber-900 [&>svg]:text-[#F59E0B]",
                danger: "border-red-200 bg-red-50 text-red-900 [&>svg]:text-[#DC2626]",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    },
);

export interface AlertProps
    extends
        React.HTMLAttributes<HTMLDivElement>,
        VariantProps<typeof alertVariants> {}

export function Alert({ className, variant, ...props }: AlertProps) {
    return (
        <div
            role="alert"
            data-slot="alert"
            data-variant={variant ?? "default"}
            className={cn(alertVariants({ variant }), className)}
            {...props}
        />
    );
}

export function AlertTitle({
    className,
    ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
    return (
        <h5
            className={cn(
                "font-semibold leading-snug tracking-tight",
                className,
            )}
            {...props}
        />
    );
}

export function AlertDescription({
    className,
    ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
    return (
        <div
            className={cn("mt-1 text-sm opacity-90 leading-relaxed", className)}
            {...props}
        />
    );
}
