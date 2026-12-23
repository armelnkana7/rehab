import { Link } from "@inertiajs/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { PaginationLink } from "@/types";

interface PaginationProps {
    links: PaginationLink[];
    from?: number | null;
    to?: number | null;
    total?: number;
}

export function Pagination({ links, from, to, total }: PaginationProps) {
    const { t } = useTranslation();

    if (links.length <= 3) {
        return null;
    }

    const previousLink = links[0];
    const nextLink = links[links.length - 1];
    const pageLinks = links.slice(1, -1);

    return (
        <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row">
            {typeof total === "number" && from != null && to != null && (
                <p className="text-xs text-[#64748B]">
                    {t("Affichage de")}{" "}
                    <span className="font-medium text-[#172554]">{from}</span>{" "}
                    {t("à")}{" "}
                    <span className="font-medium text-[#172554]">{to}</span>{" "}
                    {t("sur")}{" "}
                    <span className="font-medium text-[#172554]">{total}</span>{" "}
                    {t("résultats")}
                </p>
            )}

            <nav
                aria-label={t("Pagination")}
                className="flex items-center gap-1.5"
            >
                {previousLink?.url ? (
                    <Link
                        href={previousLink.url}
                        preserveScroll
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-[#172554] transition hover:bg-[#EFF6FF]"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        <span className="hidden sm:inline">
                            {t("Précédent")}
                        </span>
                    </Link>
                ) : (
                    <span className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-3 text-sm text-slate-400">
                        <ChevronLeft className="h-4 w-4" />
                        <span className="hidden sm:inline">
                            {t("Précédent")}
                        </span>
                    </span>
                )}

                <div className="hidden items-center gap-1 sm:flex">
                    {pageLinks.map((link, index) =>
                        link.url ? (
                            <Link
                                key={`${link.label}-${index}`}
                                href={link.url}
                                preserveScroll
                                className={cn(
                                    "inline-flex h-10 min-w-[40px] items-center justify-center rounded-lg px-3 text-sm font-medium transition",
                                    link.active
                                        ? "bg-[#2563EB] text-white shadow-xs"
                                        : "border border-slate-200 bg-white text-[#172554] hover:bg-[#EFF6FF]",
                                )}
                            >
                                {link.label}
                            </Link>
                        ) : (
                            <span
                                key={`${link.label}-${index}`}
                                className="inline-flex h-10 min-w-[32px] items-center justify-center text-sm text-[#64748B]"
                            >
                                …
                            </span>
                        ),
                    )}
                </div>

                {nextLink?.url ? (
                    <Link
                        href={nextLink.url}
                        preserveScroll
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-[#172554] transition hover:bg-[#EFF6FF]"
                    >
                        <span className="hidden sm:inline">{t("Suivant")}</span>
                        <ChevronRight className="h-4 w-4" />
                    </Link>
                ) : (
                    <span className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-3 text-sm text-slate-400">
                        <span className="hidden sm:inline">{t("Suivant")}</span>
                        <ChevronRight className="h-4 w-4" />
                    </span>
                )}
            </nav>
        </div>
    );
}
