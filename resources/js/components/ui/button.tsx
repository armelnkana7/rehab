import { cva, type VariantProps } from "class-variance-authority";
import { Slot as SlotPrimitive } from "radix-ui";
import type * as React from "react";
import { translateReactNode } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:pointer-events-none [&_svg]:shrink-0",
    {
        variants: {
            variant: {
                default:
                    "bg-primary text-primary-foreground shadow-[0_6px_16px_-6px_rgba(14,105,161,0.4)] hover:brightness-110 active:scale-[0.98]",
                destructive:
                    "bg-gradient-to-r from-[#BE123C] to-[#E11D48] text-white shadow-[0_6px_16px_-6px_rgba(225,29,72,0.5)] hover:brightness-110 active:scale-[0.98]",
                outline:
                    "border border-border bg-card text-foreground shadow-2xs hover:border-ring hover:bg-accent hover:text-accent-foreground active:scale-[0.98]",
                secondary:
                    "bg-secondary text-secondary-foreground hover:bg-accent active:scale-[0.98]",
                ghost: "text-foreground hover:bg-accent hover:text-accent-foreground active:scale-[0.98]",
                link: "text-primary underline-offset-4 hover:underline",
                success:
                    "bg-gradient-to-r from-[#15803D] to-[#16A34A] text-white shadow-[0_6px_16px_-6px_rgba(22,163,74,0.5)] hover:brightness-110 active:scale-[0.98]",
            },
            size: {
                default: "min-h-[44px] px-4 py-2.5",
                sm: "min-h-[36px] rounded-lg px-3 py-1.5 text-xs",
                lg: "min-h-[48px] rounded-xl px-6 py-3 text-base",
                icon: "h-11 w-11",
                "icon-sm": "h-9 w-9 rounded-lg",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    },
);

export interface ButtonProps
    extends
        React.ButtonHTMLAttributes<HTMLButtonElement>,
        VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}

export function Button({
    className,
    variant,
    size,
    asChild = false,
    children,
    ...props
}: ButtonProps) {
    const Comp = asChild ? SlotPrimitive.Root : "button";

    return (
        <Comp
            data-slot="button"
            className={cn(buttonVariants({ variant, size, className }))}
            {...props}
        >
            {translateReactNode(children)}
        </Comp>
    );
}

export { buttonVariants };
