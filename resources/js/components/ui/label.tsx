import { Label as LabelPrimitive } from "radix-ui";
import type * as React from "react";
import { translateReactNode } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function Label({
    className,
    children,
    ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
    return (
        <LabelPrimitive.Root
            data-slot="label"
            className={cn(
                "text-sm font-medium leading-none text-[#172554] peer-disabled:cursor-not-allowed peer-disabled:opacity-60",
                className,
            )}
            {...props}
        >
            {translateReactNode(children)}
        </LabelPrimitive.Root>
    );
}
