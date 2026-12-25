import { Head, Link } from "@inertiajs/react";
import { Activity, ArrowRight, ShieldCheck, Stethoscope } from "lucide-react";
import { AnimatedHeart } from "@/components/cardio/AnimatedHeart";
import { ECGAnimation } from "@/components/cardio/ECGAnimation";
import { GradientCard } from "@/components/cardio/GradientCard";
import { LanguageSwitcher } from "@/components/cardio/LanguageSwitcher";
import { SectionReveal } from "@/components/cardio/SectionReveal";
import { PwaInstallButton } from "@/components/shared/PwaInstallButton";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";
import type { SharedPageProps } from "@/types";

export default function Welcome({ auth }: SharedPageProps) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t("Réadaptation cardiovasculaire à domicile")} />

            <div className="flex min-h-screen flex-col text-[#172554]">
                <header className="cr-glass sticky top-0 z-30 border-b border-slate-200/70">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-2.5">
                            <AnimatedHeart
                                size="sm"
                                intensity="subtle"
                                showEcg
                                showHalo={false}
                            />
                            <span className="hidden text-lg font-bold tracking-tight text-[#123D73] sm:inline">
                                Cardio Rehab
                            </span>
                        </div>

                        <nav className="flex items-center gap-3">
                            <LanguageSwitcher />
                            <ThemeToggle />
                            <PwaInstallButton />
                            <Button asChild>
                                <Link
                                    href={auth.user ? "/dashboard" : "/login"}
                                >
                                    {auth.user
                                        ? t("Mon espace santé")
                                        : t("Se connecter")}
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        </nav>
                    </div>
                </header>

                <main className="flex-1">
                    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
                        <GradientCard variant="hero" className="p-7 sm:p-12">
                            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                                <div className="lg:col-span-8">
                                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-blue-100 backdrop-blur-xs">
                                        <ShieldCheck className="h-3.5 w-3.5 text-[#38BDF8]" />
                                        {t(
                                            "Plateforme médicale de télé-réadaptation cardiaque",
                                        )}
                                    </span>

                                    <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
                                        {t(
                                            "Votre réadaptation cardiovasculaire à domicile, guidée et sécurisée.",
                                        )}
                                    </h1>

                                    <p className="mt-5 max-w-2xl text-base leading-relaxed text-blue-100/90 sm:text-lg">
                                        {t(
                                            "Cardio Rehab accompagne les patients souffrant d'insuffisance cardiaque au quotidien et offre aux cardiologues un télésuivi clinique précis, fluide et réactif.",
                                        )}
                                    </p>

                                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                        <Button
                                            asChild
                                            size="lg"
                                            className="bg-white text-[#123D73] hover:bg-blue-50 hover:text-[#123D73] shadow-lg"
                                        >
                                            <Link
                                                href={
                                                    auth.user
                                                        ? "/dashboard"
                                                        : "/login"
                                                }
                                            >
                                                {auth.user
                                                    ? t(
                                                          "Ouvrir mon tableau de bord",
                                                      )
                                                    : t("Accéder à mon espace")}
                                                <ArrowRight className="h-4 w-4" />
                                            </Link>
                                        </Button>
                                    </div>
                                </div>

                                <div className="flex flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm lg:col-span-4">
                                    <AnimatedHeart
                                        size="xl"
                                        intensity="prominent"
                                        variant="light"
                                        showEcg
                                        showHalo
                                    />
                                    <div className="mt-5 w-full">
                                        <ECGAnimation
                                            height={38}
                                            variant="light"
                                        />
                                    </div>
                                    <p className="mt-3 text-center text-xs font-medium text-blue-100/85">
                                        {t(
                                            "Suivi structuré • Alertes cliniques • Confidentialité stricte",
                                        )}
                                    </p>
                                </div>
                            </div>
                        </GradientCard>

                        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
                            <SectionReveal delay={0.05}>
                                <div className="cr-card-surface h-full rounded-2xl p-6">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-[#2563EB] ring-1 ring-[#60A5FA]/30">
                                        <Activity className="h-5 w-5" />
                                    </div>
                                    <h2 className="mt-4 text-base font-semibold text-[#123D73]">
                                        {t("Séances guidées & échelle de Borg")}
                                    </h2>
                                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                                        {t(
                                            "Planning clair, chronomètre temps réel, consignes de sécurité et suivi quotidien adaptés à tous les écrans.",
                                        )}
                                    </p>
                                </div>
                            </SectionReveal>

                            <SectionReveal delay={0.12}>
                                <div className="cr-card-surface h-full rounded-2xl p-6">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E0F2FE] to-[#EFF6FF] text-[#0284C7] ring-1 ring-[#38BDF8]/30">
                                        <Stethoscope className="h-5 w-5" />
                                    </div>
                                    <h2 className="mt-4 text-base font-semibold text-[#123D73]">
                                        {t("Télésuivi cardiologique avancé")}
                                    </h2>
                                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                                        {t(
                                            "Dossier patient en 10 onglets, courbes d’évolution clinique et alertes automatiques sur seuils configurables.",
                                        )}
                                    </p>
                                </div>
                            </SectionReveal>

                            <SectionReveal delay={0.19}>
                                <div className="cr-card-surface h-full rounded-2xl p-6">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-green-50 to-emerald-100/70 text-[#16A34A] ring-1 ring-green-200">
                                        <ShieldCheck className="h-5 w-5" />
                                    </div>
                                    <h2 className="mt-4 text-base font-semibold text-[#123D73]">
                                        {t("Confidentialité médicale native")}
                                    </h2>
                                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                                        {t(
                                            "Isolation stricte des dossiers patients, stockage privé avec liens signés temporaires et traçabilité complète.",
                                        )}
                                    </p>
                                </div>
                            </SectionReveal>
                        </div>
                    </section>
                </main>

                <footer className="border-t border-slate-200/70 bg-white/80 py-6 text-center text-xs text-[#64748B]">
                    © {new Date().getFullYear()} Cardio Rehab —{" "}
                    {t("Plateforme de réadaptation cardiovasculaire.")}
                </footer>
            </div>
        </>
    );
}
