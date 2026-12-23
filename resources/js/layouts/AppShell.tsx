import { Link, router, usePage } from "@inertiajs/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
    Bell,
    ChevronDown,
    LogOut,
    Menu,
    MoreHorizontal,
    PanelLeftClose,
    PanelLeftOpen,
    User as UserIcon,
} from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { Toaster } from "sonner";
import { AnimatedHeart } from "@/components/cardio/AnimatedHeart";
import { CardioLoader } from "@/components/cardio/CardioLoader";
import { CommandPalette } from "@/components/cardio/CommandPalette";
import { LanguageSwitcher } from "@/components/cardio/LanguageSwitcher";
import { CARDIO_SPRING } from "@/components/cardio/motion-presets";
import { PageTransition } from "@/components/cardio/PageTransition";
import { PulseIndicator } from "@/components/cardio/PulseIndicator";
import { FlashToasts } from "@/components/shared/FlashToasts";
import { PwaInstallButton } from "@/components/shared/PwaInstallButton";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { SharedPageProps } from "@/types";

export interface NavItem {
    label: string;
    shortLabel?: string;
    href: string;
    icon: ReactNode;
    badge?: number | string;
    matchPrefix?: string;
}

interface AppShellProps {
    spaceLabel: string;
    navigation: NavItem[];
    mobileBottomNav?: NavItem[];
    notificationsHref?: string;
    unreadNotificationsCount?: number;
    headerActions?: ReactNode;
    children: ReactNode;
}

function getInitials(name?: string): string {
    if (!name) {
        return "CR";
    }

    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("");
}

export function AppShell({
    spaceLabel,
    navigation,
    mobileBottomNav,
    notificationsHref,
    unreadNotificationsCount = 0,
    headerActions,
    children,
}: AppShellProps) {
    const page = usePage<SharedPageProps>();
    const { t } = useTranslation();
    const currentUrl = page.url;
    const user = page.props.auth.user;
    const prefersReducedMotion = useReducedMotion();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [isNavigatingSlow, setIsNavigatingSlow] = useState(false);

    useEffect(() => {
        let timer: number | null = null;

        const removeStart = router.on("start", () => {
            timer = window.setTimeout(() => setIsNavigatingSlow(true), 380);
        });

        const removeFinish = router.on("finish", () => {
            if (timer !== null) {
                window.clearTimeout(timer);
                timer = null;
            }
            setIsNavigatingSlow(false);
        });

        return () => {
            if (timer !== null) {
                window.clearTimeout(timer);
            }
            removeStart();
            removeFinish();
        };
    }, []);

    const isActive = (item: NavItem): boolean => {
        if (item.matchPrefix) {
            return (
                currentUrl === item.href ||
                currentUrl.startsWith(item.matchPrefix)
            );
        }

        return currentUrl === item.href;
    };

    const handleLogout = () => {
        router.post("/logout");
    };

    const renderNavLinks = (compact: boolean, onNavigate?: () => void) => (
        <nav
            className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4"
            aria-label="Navigation principale"
        >
            {navigation.map((item) => {
                const active = isActive(item);

                const linkContent = (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        className={cn(
                            "group relative flex min-h-[44px] items-center rounded-xl text-sm font-medium transition-colors",
                            compact
                                ? "justify-center px-2 py-2.5"
                                : "justify-between gap-3 px-3.5 py-2.5",
                            active
                                ? "text-[#123D73]"
                                : "text-[#64748B] hover:text-[#172554]",
                        )}
                    >
                        {active && (
                            <motion.span
                                layoutId={
                                    compact
                                        ? "sidebar-pill-compact"
                                        : "sidebar-pill"
                                }
                                transition={
                                    prefersReducedMotion
                                        ? { duration: 0 }
                                        : CARDIO_SPRING
                                }
                                className="absolute inset-0 rounded-xl border border-sky-200 bg-gradient-to-r from-[#F0F9FF] to-[#E0F2FE]/80 shadow-2xs"
                            />
                        )}
                        {active && (
                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-[#E11D48] to-[#F43F5E]" />
                        )}

                        <span
                            className={cn(
                                "relative z-10 flex min-w-0 items-center",
                                compact ? "" : "gap-3",
                            )}
                        >
                            <span
                                className={cn(
                                    "shrink-0 transition-transform duration-150 group-hover:scale-105",
                                    active
                                        ? "text-[#E11D48]"
                                        : "text-slate-400 group-hover:text-[#0EA5E9]",
                                )}
                            >
                                {item.icon}
                            </span>
                            {!compact && (
                                <span className="truncate">{item.label}</span>
                            )}
                        </span>

                        {!compact &&
                            item.badge !== undefined &&
                            item.badge !== 0 && (
                                <Badge
                                    variant={active ? "default" : "secondary"}
                                    className="relative z-10 text-[11px]"
                                >
                                    {item.badge}
                                </Badge>
                            )}
                    </Link>
                );

                if (compact) {
                    return (
                        <Tooltip key={item.href}>
                            <TooltipTrigger asChild>
                                {linkContent}
                            </TooltipTrigger>
                            <TooltipContent side="right">
                                {item.label}
                            </TooltipContent>
                        </Tooltip>
                    );
                }

                return linkContent;
            })}
        </nav>
    );

    return (
        <TooltipProvider delayDuration={180}>
            <div className="flex min-h-screen text-[#172554]">
                <FlashToasts />

                <AnimatePresence>
                    {isNavigatingSlow && (
                        <CardioLoader
                            fullscreen
                            message={t("common.loading")}
                        />
                    )}
                </AnimatePresence>

                {/* Sidebar fixe Desktop (>= lg) avec mode compact */}
                <aside
                    className={cn(
                        "hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col lg:border-r lg:border-slate-200/80 lg:bg-white/95 lg:backdrop-blur-md lg:transition-[width] lg:duration-200",
                        sidebarCollapsed ? "lg:w-[80px]" : "lg:w-64",
                    )}
                >
                    <div
                        className={cn(
                            "flex h-16 items-center border-b border-slate-100",
                            sidebarCollapsed
                                ? "justify-center px-2"
                                : "justify-between gap-2 px-4",
                        )}
                    >
                        <div className="flex min-w-0 items-center gap-2.5">
                            <AnimatedHeart
                                size="sm"
                                intensity="minimal"
                                showEcg
                                showHalo={false}
                            />
                            {!sidebarCollapsed && (
                                <div className="min-w-0">
                                    <p className="truncate text-base font-bold tracking-tight text-[#123D73]">
                                        Cardio Rehab
                                    </p>
                                    <p className="truncate text-[11px] font-medium text-[#64748B]">
                                        {spaceLabel}
                                    </p>
                                </div>
                            )}
                        </div>

                        {!sidebarCollapsed && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Réduire la barre latérale"
                                onClick={() => setSidebarCollapsed(true)}
                            >
                                <PanelLeftClose className="h-4 w-4 text-[#64748B]" />
                            </Button>
                        )}
                    </div>

                    {sidebarCollapsed && (
                        <div className="flex justify-center border-b border-slate-100 py-2">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Déployer la barre latérale"
                                onClick={() => setSidebarCollapsed(false)}
                            >
                                <PanelLeftOpen className="h-4 w-4 text-[#64748B]" />
                            </Button>
                        </div>
                    )}

                    {renderNavLinks(sidebarCollapsed)}

                    <div className="border-t border-slate-100 p-3">
                        <Link
                            href="/profile"
                            className={cn(
                                "flex items-center rounded-xl transition hover:bg-[#EFF6FF]",
                                sidebarCollapsed
                                    ? "justify-center p-2"
                                    : "gap-3 px-3 py-2.5",
                            )}
                        >
                            <Avatar className="h-9 w-9 ring-2 ring-[#EFF6FF]">
                                <AvatarFallback className="bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-[#123D73]">
                                    {getInitials(user?.name)}
                                </AvatarFallback>
                            </Avatar>
                            {!sidebarCollapsed && (
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-[#172554]">
                                        {user?.name ?? "Utilisateur"}
                                    </p>
                                    <p className="truncate text-xs text-[#64748B]">
                                        {user?.email}
                                    </p>
                                </div>
                            )}
                        </Link>
                    </div>
                </aside>

                {/* Drawer mobile (< lg) */}
                <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                    <SheetContent side="left" className="p-0">
                        <SheetHeader>
                            <div className="flex items-center gap-2.5">
                                <AnimatedHeart
                                    size="sm"
                                    intensity="subtle"
                                    showEcg
                                    showHalo={false}
                                />
                                <div>
                                    <SheetTitle className="text-[#123D73]">
                                        Cardio Rehab
                                    </SheetTitle>
                                    <p className="text-xs text-[#64748B]">
                                        {spaceLabel}
                                    </p>
                                </div>
                            </div>
                        </SheetHeader>
                        {renderNavLinks(false, () => setMobileMenuOpen(false))}
                        <div className="border-t border-slate-100 p-4">
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full justify-start gap-2.5 text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
                                onClick={handleLogout}
                            >
                                <LogOut className="h-4 w-4" />
                                Se déconnecter
                            </Button>
                        </div>
                    </SheetContent>
                </Sheet>

                {/* Zone principale */}
                <div
                    className={cn(
                        "flex min-w-0 flex-1 flex-col transition-[padding] duration-200",
                        sidebarCollapsed ? "lg:pl-[80px]" : "lg:pl-64",
                    )}
                >
                    {/* Header translucide sticky */}
                    <header className="cr-glass sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200/70 px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-3">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="lg:hidden"
                                aria-label="Ouvrir le menu"
                                onClick={() => setMobileMenuOpen(true)}
                            >
                                <Menu className="h-5 w-5" />
                            </Button>
                            <div className="flex items-center gap-2 lg:hidden">
                                <AnimatedHeart
                                    size="sm"
                                    intensity="minimal"
                                    showEcg
                                    showHalo={false}
                                />
                                <span className="text-base font-bold text-[#123D73]">
                                    Cardio Rehab
                                </span>
                            </div>
                            <span className="cr-role-pill hidden items-center gap-2 rounded-full border border-[#60A5FA]/30 bg-[#EFF6FF]/90 px-3 py-1 text-xs font-semibold text-[#123D73] lg:inline-flex">
                                <PulseIndicator tone="blue" />
                                {spaceLabel}
                            </span>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-3">
                            <PwaInstallButton />
                            <ThemeToggle />
                            <LanguageSwitcher className="hidden sm:inline-flex" />
                            {headerActions}
                            {notificationsHref && (
                                <Link
                                    href={notificationsHref}
                                    aria-label="Notifications"
                                    className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#64748B] transition hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                                >
                                    <Bell className="h-5 w-5" />
                                    {unreadNotificationsCount > 0 && (
                                        <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-bold text-white shadow-xs">
                                            {unreadNotificationsCount > 9
                                                ? "9+"
                                                : unreadNotificationsCount}
                                        </span>
                                    )}
                                </Link>
                            )}

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        type="button"
                                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-slate-200/80 bg-white/95 px-2.5 py-1.5 text-sm shadow-2xs transition hover:border-[#60A5FA]/50 hover:bg-[#EFF6FF]/60"
                                    >
                                        <Avatar className="h-7 w-7">
                                            <AvatarFallback className="bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-xs text-[#123D73]">
                                                {getInitials(user?.name)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="hidden max-w-[140px] truncate font-medium text-[#172554] sm:inline">
                                            {user?.name ?? "Compte"}
                                        </span>
                                        <ChevronDown className="h-4 w-4 text-[#64748B]" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="w-56"
                                >
                                    <DropdownMenuLabel>
                                        <div className="truncate font-semibold text-[#172554]">
                                            {user?.name}
                                        </div>
                                        <div className="truncate text-[11px] font-normal normal-case text-[#64748B]">
                                            {user?.email}
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href="/profile"
                                            className="w-full"
                                        >
                                            <UserIcon className="h-4 w-4" />
                                            {t("common.profile_security")}
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onSelect={handleLogout}
                                        className="text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626] focus:bg-red-50 focus:text-[#DC2626]"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        {t("common.logout")}
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </header>

                    {/* Contenu principal avec transition fluide */}
                    <main
                        className={cn(
                            "mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8",
                            mobileBottomNav && "pb-24 lg:pb-8",
                        )}
                    >
                        <PageTransition key={currentUrl}>
                            {children}
                        </PageTransition>
                    </main>
                </div>

                {/* Bottom Navigation Mobile (Espace Patient) */}
                {mobileBottomNav && mobileBottomNav.length > 0 && (
                    <nav
                        aria-label="Navigation mobile"
                        className="cr-glass fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/85 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
                    >
                        <div className="mx-auto grid max-w-md grid-cols-5 gap-1 py-1.5">
                            {mobileBottomNav.slice(0, 4).map((item) => {
                                const active = isActive(item);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            "relative flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-1 text-[11px] font-semibold transition-transform active:scale-95",
                                            active
                                                ? "text-[#2563EB]"
                                                : "text-[#64748B] hover:text-[#172554]",
                                        )}
                                    >
                                        {active && (
                                            <motion.span
                                                layoutId="mobile-tab-pill"
                                                transition={{
                                                    type: "spring",
                                                    stiffness: 420,
                                                    damping: 32,
                                                }}
                                                className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-b from-[#EFF6FF] to-[#DBEAFE] shadow-2xs"
                                            />
                                        )}
                                        {item.icon}
                                        <span className="max-w-full truncate">
                                            {item.shortLabel ?? item.label}
                                        </span>
                                    </Link>
                                );
                            })}

                            <Drawer>
                                <DrawerTrigger asChild>
                                    <button
                                        type="button"
                                        className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-1 text-[11px] font-semibold text-[#64748B] transition-transform hover:text-[#172554] active:scale-95"
                                    >
                                        <MoreHorizontal className="h-5 w-5" />
                                        <span className="truncate">Plus</span>
                                    </button>
                                </DrawerTrigger>
                                <DrawerContent>
                                    <DrawerHeader>
                                        <DrawerTitle>{spaceLabel}</DrawerTitle>
                                    </DrawerHeader>
                                    <div className="grid grid-cols-2 gap-2.5 overflow-y-auto px-4 pb-6">
                                        {navigation.slice(4).map((item) => {
                                            const active = isActive(item);
                                            return (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    className={cn(
                                                        "flex items-center gap-3 rounded-2xl border p-3.5 text-sm font-semibold transition-all active:scale-98",
                                                        active
                                                            ? "border-[#2563EB]/30 bg-[#EFF6FF] text-[#2563EB]"
                                                            : "border-slate-200 bg-slate-50/70 text-[#172554] hover:bg-slate-100",
                                                    )}
                                                >
                                                    <span className="shrink-0">
                                                        {item.icon}
                                                    </span>
                                                    <span className="line-clamp-2 text-left text-xs">
                                                        {item.label}
                                                    </span>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                </DrawerContent>
                            </Drawer>
                        </div>
                    </nav>
                )}
                <Toaster richColors position="top-right" closeButton />
                <CommandPalette
                    navigation={navigation}
                    spaceLabel={spaceLabel}
                />
            </div>
        </TooltipProvider>
    );
}
