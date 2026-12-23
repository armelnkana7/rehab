import type * as React from "react";
import { translateText } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function Input({
    className,
    type,
    placeholder,
    ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            type={type}
            placeholder={
                typeof placeholder === "string"
                    ? translateText(placeholder)
                    : placeholder
            }
            data-slot="input"
            className={cn(
                "flex min-h-[44px] w-full rounded-xl border border-input bg-background px-3.5 py-2 text-base text-foreground shadow-2xs transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 sm:text-sm",
                className,
            )}
            {...props}
        />
    );
}
