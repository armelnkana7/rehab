import { router } from "@inertiajs/react";
import { Globe } from "lucide-react";
import { route } from "ziggy-js";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n";

export function LanguageSwitcher({ className }: { className?: string }) {
    const { locale } = useTranslation();

    const switchTo = (next: "fr" | "en") => {
        if (next === locale) {
            return;
        }
        router.post(
            route("locale.update"),
            { locale: next },
            { preserveScroll: true },
        );
    };

    return (
        <div
            role="group"
            aria-label="Langue"
            className={cn(
                "inline-flex items-center gap-0.5 rounded-xl border border-slate-200/80 bg-white/95 p-0.5 shadow-2xs",
                className,
            )}
        >
            <Globe className="mx-1.5 h-3.5 w-3.5 text-[#64748B]" />
            {(["fr", "en"] as const).map((lang) => (
                <button
                    key={lang}
                    type="button"
                    onClick={() => switchTo(lang)}
                    className={cn(
                        "min-h-[30px] cursor-pointer rounded-lg px-2 text-xs font-semibold uppercase transition-colors",
                        locale === lang
                            ? "bg-[#0369A1] text-white shadow-2xs"
                            : "text-[#64748B] hover:bg-[#F0F9FF] hover:text-[#0C4A6E]",
                    )}
                >
                    {lang}
                </button>
            ))}
        </div>
    );
}
