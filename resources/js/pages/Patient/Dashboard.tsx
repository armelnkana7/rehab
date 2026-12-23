import { Head, Link } from "@inertiajs/react";
import {
    Activity,
    ArrowRight,
    CalendarHeart,
    CheckCircle2,
    HeartPulse,
    Play,
    Sparkles,
    Stethoscope,
} from "lucide-react";
import {
    ActivityTimeline,
    type ActivityTimelineItem,
} from "@/components/cardio/ActivityTimeline";
import { AnimatedHeart } from "@/components/cardio/AnimatedHeart";
import { CardioProgress } from "@/components/cardio/CardioProgress";
import { GradientCard } from "@/components/cardio/GradientCard";
import { HealthMetricCard } from "@/components/cardio/HealthMetricCard";
import { SectionReveal } from "@/components/cardio/SectionReveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { PatientLayout } from "@/layouts/PatientLayout";
import { useTranslation } from "@/lib/i18n";

interface PatientDashboardProps {
    greetingName: string;
    program: {
        id: number;
        title: string;
        objectives: string | null;
        progress_percentage: number;
        completed_sessions: number;
        remaining_sessions: number;
        total_sessions: number;
    } | null;
    adherence: number;
    todaySessions: Array<{
        id: number;
        title: string;
        estimated_duration_minutes: number;
        target_intensity_label: string;
        status: string;
        status_label: string;
        exercises_count: number;
    }>;
    latestMeasurements: {
        date: string | null;
        weight_kg: string | null;
        fatigue_level: number | null;
        dyspnea_level: number | null;
        heart_rate_bpm: number | null;
        systolic_bp: number | null;
        diastolic_bp: number | null;
    };
    recommendations: Array<{
        id: number;
        title: string;
        content: string;
        author_name: string;
        created_at: string | null;
    }>;
    unreadNotificationsCount: number;
}

export default function PatientDashboard({
    greetingName,
    program,
    adherence,
    todaySessions,
    latestMeasurements,
    recommendations,
    unreadNotificationsCount,
}: PatientDashboardProps) {
    const { t } = useTranslation();
    const numericWeight = latestMeasurements.weight_kg
        ? Number.parseFloat(latestMeasurements.weight_kg)
        : null;

    const recommendationTimeline: ActivityTimelineItem[] = recommendations.map(
        (rec) => ({
            id: rec.id,
            title: rec.title,
            subtitle: rec.content,
            timestamp: `${rec.author_name}${rec.created_at ? ` • ${rec.created_at}` : ""}`,
            tone: "blue",
            badge: { label: t("Validé"), variant: "secondary" },
        }),
    );

    return (
        <PatientLayout unreadNotificationsCount={unreadNotificationsCount}>
            <Head title={t("Mon tableau de bord")} />

            {/* Section de bienvenue premium avec cœur animé + progression circulaire */}
            <GradientCard variant="hero" showEcg className="mb-6">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-3">
                            <AnimatedHeart
                                size="md"
                                intensity="subtle"
                                variant="light"
                                showEcg
                                showHalo
                            />
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
                                <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
                                {t("Votre espace de réadaptation")}
                            </span>
                        </div>

                        <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                            {t("Bonjour {{name}}", { name: greetingName })}
                        </h1>
                        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-blue-100/90 sm:text-base">
                            {program
                                ? program.objectives ||
                                  t("Vous progressez sur « {{title}} ».", {
                                      title: program.title,
                                  })
                                : t(
                                      "Suivez vos constantes quotidiennes et vos séances de réadaptation à votre rythme.",
                                  )}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-3">
                            <Button
                                asChild
                                size="lg"
                                className="bg-white text-[#123D73] shadow-md hover:bg-blue-50 hover:text-[#123D73]"
                            >
                                <Link href="/patient/program">
                                    <CalendarHeart className="h-4 w-4" />
                                    {t("Mon programme")}
                                </Link>
                            </Button>
                            <Button
                                asChild
                                size="lg"
                                variant="outline"
                                className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                            >
                                <Link href="/patient/daily-tracking">
                                    <Activity className="h-4 w-4" />
                                    {t("Mes mesures du jour")}
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {program && (
                        <div className="flex shrink-0 items-center gap-5 self-start rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm lg:self-center">
                            <CardioProgress
                                value={program.progress_percentage}
                                size={116}
                                strokeWidth={9}
                                tone="light"
                                sublabel={t("Avancement")}
                            />
                            <div className="space-y-1 text-sm text-blue-50">
                                <p className="font-semibold text-white">
                                    {t("Programme actif")}
                                </p>
                                <p className="text-xs text-blue-100">
                                    {t("{{count}} séance(s) réalisée(s)", {
                                        count: program.completed_sessions,
                                    })}
                                </p>
                                <p className="text-xs text-blue-100">
                                    {t("{{count}} séance(s) restante(s)", {
                                        count: program.remaining_sessions,
                                    })}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </GradientCard>

            {/* Indicateurs de santé animés (données réelles uniquement) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <HealthMetricCard
                    title={t("Séances réalisées")}
                    value={program?.completed_sessions ?? 0}
                    subtitle={
                        program
                            ? t("sur {{count}} planifiées", {
                                  count: program.total_sessions,
                              })
                            : t("Aucun programme actif")
                    }
                    icon={<CheckCircle2 className="h-5 w-5" />}
                    accent="green"
                    delay={0.04}
                />
                <HealthMetricCard
                    title={t("Observance")}
                    value={adherence}
                    unit="%"
                    subtitle={t("Régularité de votre suivi")}
                    icon={<CalendarHeart className="h-5 w-5" />}
                    accent="cyan"
                    badge={{
                        label:
                            adherence >= 75
                                ? t("Excellente")
                                : t("À encourager"),
                        variant: adherence >= 75 ? "success" : "warning",
                    }}
                    delay={0.08}
                />
                <HealthMetricCard
                    title={t("Dernier poids")}
                    value={
                        numericWeight !== null && !Number.isNaN(numericWeight)
                            ? numericWeight
                            : "—"
                    }
                    unit={numericWeight !== null ? "kg" : undefined}
                    decimals={1}
                    subtitle={
                        latestMeasurements.date
                            ? t("Relevé du {{date}}", {
                                  date: latestMeasurements.date,
                              })
                            : t("À renseigner")
                    }
                    icon={<Activity className="h-5 w-5" />}
                    accent="blue"
                    delay={0.12}
                />
                <HealthMetricCard
                    title={t("Tension & Pouls")}
                    value={
                        latestMeasurements.systolic_bp
                            ? `${latestMeasurements.systolic_bp}/${latestMeasurements.diastolic_bp}`
                            : "—"
                    }
                    unit={latestMeasurements.systolic_bp ? "mmHg" : undefined}
                    subtitle={
                        latestMeasurements.heart_rate_bpm
                            ? t("Pouls au repos : {{value}} bpm", {
                                  value: latestMeasurements.heart_rate_bpm,
                              })
                            : t("Aucune mesure récente")
                    }
                    icon={<HeartPulse className="h-5 w-5" />}
                    accent="blue"
                    delay={0.16}
                />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Séance du jour mise en valeur */}
                <SectionReveal delay={0.12}>
                    <Card className="h-full overflow-hidden">
                        <CardHeader className="border-b border-slate-100/80 pb-4">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <CardTitle>
                                        {t("Séance prévue aujourd’hui")}
                                    </CardTitle>
                                    <CardDescription className="mt-1">
                                        {t(
                                            "Exercices guidés avec chronomètre et échelle de Borg.",
                                        )}
                                    </CardDescription>
                                </div>
                                <Badge variant="secondary">
                                    {t("Planning du jour")}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-5">
                            {todaySessions.length === 0 ? (
                                <div className="cr-gradient-soft rounded-2xl border border-[#60A5FA]/30 p-6 text-center">
                                    <p className="text-base font-semibold text-[#123D73]">
                                        {t(
                                            "Aucune séance planifiée aujourd’hui",
                                        )}
                                    </p>
                                    <p className="mt-1.5 text-sm text-[#64748B]">
                                        {t(
                                            "Profitez-en pour enregistrer vos mesures quotidiennes ou consulter votre prochaine séance.",
                                        )}
                                    </p>
                                    <Button
                                        asChild
                                        variant="outline"
                                        className="mt-4 bg-white"
                                    >
                                        <Link href="/patient/program">
                                            {t("Consulter mon planning")}
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {todaySessions.map((session) => (
                                        <div
                                            key={session.id}
                                            className="cr-gradient-soft flex flex-col justify-between gap-4 rounded-2xl border border-[#60A5FA]/40 p-5 sm:flex-row sm:items-center"
                                        >
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="text-base font-bold text-[#123D73]">
                                                        {session.title}
                                                    </p>
                                                    <Badge
                                                        variant={
                                                            session.status ===
                                                            "completed"
                                                                ? "success"
                                                                : "default"
                                                        }
                                                    >
                                                        {session.status_label}
                                                    </Badge>
                                                </div>
                                                <p className="mt-1.5 text-sm text-[#64748B]">
                                                    {
                                                        session.estimated_duration_minutes
                                                    }{" "}
                                                    min •{" "}
                                                    {t("Intensité {{value}}", {
                                                        value: session.target_intensity_label,
                                                    })}{" "}
                                                    •{" "}
                                                    {t("{{count}} exercices", {
                                                        count: session.exercises_count,
                                                    })}
                                                </p>
                                            </div>
                                            {session.status !== "completed" && (
                                                <Button asChild size="lg">
                                                    <Link
                                                        href={`/patient/program/sessions/${session.id}`}
                                                    >
                                                        <Play className="h-4 w-4" />
                                                        {t("Démarrer")}
                                                    </Link>
                                                </Button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </SectionReveal>

                {/* Recommandations validées du cardiologue en timeline */}
                <SectionReveal delay={0.18}>
                    <Card className="h-full">
                        <CardHeader className="border-b border-slate-100/80 pb-4">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-[#2563EB]">
                                    <Stethoscope className="h-4 w-4" />
                                </div>
                                <div>
                                    <CardTitle>
                                        {t("Recommandations médicales")}
                                    </CardTitle>
                                    <CardDescription>
                                        {t(
                                            "Conseils validés par votre cardiologue référent.",
                                        )}
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-5">
                            <ActivityTimeline
                                items={recommendationTimeline}
                                emptyMessage={t(
                                    "Aucune recommandation particulière publiée récemment.",
                                )}
                            />
                        </CardContent>
                    </Card>
                </SectionReveal>
            </div>
        </PatientLayout>
    );
}
