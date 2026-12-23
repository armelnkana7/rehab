import { router } from "@inertiajs/react";
import { Command } from "cmdk";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import type { NavItem } from "@/layouts/AppShell";
import { useTranslation } from "@/lib/i18n";

interface CommandPaletteProps {
    navigation: NavItem[];
    spaceLabel: string;
}

export function CommandPalette({
    navigation,
    spaceLabel,
}: CommandPaletteProps) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setOpen((prev) => !prev);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    if (!open) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/40 px-4 pt-[15vh] backdrop-blur-xs"
            onClick={() => setOpen(false)}
        >
            <div
                className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <Command label={t("Navigation rapide")}>
                    <div className="flex items-center gap-2.5 border-b border-slate-200 px-4 py-3">
                        <Search className="h-4 w-4 shrink-0 text-[#64748B]" />
                        <Command.Input
                            autoFocus
                            placeholder={t("Rechercher dans {{space}}...", {
                                space: spaceLabel,
                            })}
                            className="w-full bg-transparent text-sm text-[#172554] placeholder:text-[#94A3B8] focus:outline-none"
                        />
                        <kbd className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-[#64748B]">
                            ESC
                        </kbd>
                    </div>
                    <Command.List className="max-h-72 overflow-y-auto p-2">
                        <Command.Empty className="py-6 text-center text-sm text-[#64748B]">
                            {t("Aucun résultat trouvé.")}
                        </Command.Empty>
                        <Command.Group
                            heading={t("Navigation")}
                            className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]"
                        >
                            {navigation.map((item) => (
                                <Command.Item
                                    key={item.href}
                                    value={item.label}
                                    onSelect={() => {
                                        setOpen(false);
                                        router.visit(item.href);
                                    }}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#172554] aria-selected:bg-[#EFF6FF] aria-selected:text-[#2563EB]"
                                >
                                    <span className="text-[#64748B]">
                                        {item.icon}
                                    </span>
                                    <span>{item.label}</span>
                                </Command.Item>
                            ))}
                        </Command.Group>
                    </Command.List>
                </Command>
            </div>
        </div>
    );
}
