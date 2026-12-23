import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/utils";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;
export const SheetPortal = DialogPrimitive.Portal;

const sheetVariants = cva(
    "fixed z-50 flex flex-col border-border bg-popover text-popover-foreground shadow-xl transition-transform duration-200",
    {
        variants: {
            side: {
                left: "inset-y-0 left-0 h-full w-[85vw] max-w-[320px] border-r",
                right: "inset-y-0 right-0 h-full w-[85vw] max-w-[380px] border-l",
                bottom: "inset-x-0 bottom-0 max-h-[85vh] rounded-t-2xl border-t",
            },
        },
        defaultVariants: {
            side: "left",
        },
    },
);

export interface SheetContentProps
    extends
        React.ComponentProps<typeof DialogPrimitive.Content>,
        VariantProps<typeof sheetVariants> {}

export function SheetContent({
    side = "left",
    className,
    children,
    ...props
}: SheetContentProps) {
    return (
        <SheetPortal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#172554]/40 backdrop-blur-[2px]" />
            <DialogPrimitive.Content
                data-slot="sheet-content"
                className={cn(sheetVariants({ side }), className)}
                {...props}
            >
                {children}
                <DialogPrimitive.Close
                    aria-label="Fermer le panneau"
                    className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#64748B] transition hover:bg-slate-100 hover:text-[#172554]"
                >
                    <X className="h-5 w-5" />
                </DialogPrimitive.Close>
            </DialogPrimitive.Content>
        </SheetPortal>
    );
}

export function SheetHeader({
    className,
    ...props
}: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn(
                "flex flex-col gap-1 border-b border-border p-5 pr-12",
                className,
            )}
            {...props}
        />
    );
}

export function SheetTitle({
    className,
    ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
    return (
        <DialogPrimitive.Title
            className={cn("text-base font-semibold text-foreground", className)}
            {...props}
        />
    );
}

export function SheetDescription({
    className,
    ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
    return (
        <DialogPrimitive.Description
            className={cn("text-sm text-muted-foreground", className)}
            {...props}
        />
    );
}
