import { Link } from "@inertiajs/react";
import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import type * as React from "react";
import { AnimatedHeart } from "@/components/cardio/AnimatedHeart";
import { ECGAnimation } from "@/components/cardio/ECGAnimation";
import { LanguageSwitcher } from "@/components/cardio/LanguageSwitcher";
import { CARDIO_EASE } from "@/components/cardio/motion-presets";
import { FlashToasts } from "@/components/shared/FlashToasts";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Card } from "@/components/ui/card";
import { useTranslation } from "@/lib/i18n";

interface AuthLayoutProps {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
    const prefersReducedMotion = useReducedMotion();
    const { t } = useTranslation();

    return (
        <div className="relative flex min-h-screen flex-col justify-between overflow-hidden px-4 py-8 sm:px-6 lg:px-8">
            <FlashToasts />
            <div className="absolute right-4 top-4 flex items-center gap-2 sm:right-6 lg:right-8">
                <LanguageSwitcher />
                <ThemeToggle />
            </div>

            {/* Halo ambiant discret */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed left-1/2 top-0 -z-10 h-80 w-[34rem] -translate-x-1/2 rounded-full bg-gradient-to-b from-[#38BDF8]/18 to-transparent blur-3xl"
            />

            <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: CARDIO_EASE }}
                className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center"
            >
                <div className="mb-7 flex flex-col items-center text-center">
                    <Link
                        href="/"
                        className="group inline-flex flex-col items-center gap-2"
                    >
                        <AnimatedHeart
                            size="lg"
                            intensity="subtle"
                            showEcg
                            showHalo
                        />
                        <span className="text-xl font-bold tracking-tight text-[#123D73]">
                            Cardio Rehab
                        </span>
                    </Link>

                    <div className="mt-2 w-40 opacity-75">
                        <ECGAnimation
                            height={24}
                            variant="subtle"
                            speed="slow"
                        />
                    </div>

                    <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#172554]">
                        {t(title)}
                    </h1>
                    {subtitle && (
                        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                            {t(subtitle)}
                        </p>
                    )}
                </div>

                <Card className="p-6 shadow-[0_14px_34px_-12px_rgba(18,61,115,0.12)] sm:p-8">
                    {children}
                </Card>

                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#64748B]">
                    <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
                    <span>
                        {t(
                            "Connexion chiffrée & données médicales strictement isolées",
                        )}
                    </span>
                </div>
            </motion.div>

            <footer className="mt-8 text-center text-xs text-[#64748B]">
                © {new Date().getFullYear()} Cardio Rehab — Réadaptation
                cardiovasculaire à domicile.
            </footer>
        </div>
    );
}
