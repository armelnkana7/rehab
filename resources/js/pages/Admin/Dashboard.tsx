import { Head, Link } from "@inertiajs/react";
import {
    Activity,
    AlertTriangle,
    Building2,
    ClipboardCheck,
    Shield,
    Stethoscope,
    UserCheck,
    Users,
} from "lucide-react";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import {
    ActivityTimeline,
    type ActivityTimelineItem,
} from "@/components/cardio/ActivityTimeline";
import {
    AnimatedChart,
    CARDIO_CHART_TOOLTIP_STYLE,
} from "@/components/cardio/AnimatedChart";
import { AnimatedHeart } from "@/components/cardio/AnimatedHeart";
import { GradientCard } from "@/components/cardio/GradientCard";
import { HealthMetricCard } from "@/components/cardio/HealthMetricCard";
import { SectionReveal } from "@/components/cardio/SectionReveal";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { AdminLayout } from "@/layouts/AdminLayout";
import { useTranslation } from "@/lib/i18n";

interface AdminDashboardProps {
    stats: {
        total_users: number;
        active_patients: number;
        total_cardiologists: number;
        active_establishments: number;
        open_alerts: number;
        active_programs: number;
        completed_sessions: number;
    };
    sessionsByDay: Array<{ date: string; sessions: number }>;
    usersByRole: Array<{ role: string; count: number }>;
    recentActivities: Array<{
        id: number;
        description: string;
        log_name: string;
        event: string | null;
        causer_name: string;
        created_at: string;
    }>;
}

export default function AdminDashboard({
    stats,
    sessionsByDay,
    usersByRole,
    recentActivities,
}: AdminDashboardProps) {
    const { t } = useTranslation();
    const timelineItems: ActivityTimelineItem[] = recentActivities.map(
        (item) => ({
            id: item.id,
            title: item.description,
            subtitle: t("Par {{name}}", { name: item.causer_name }),
            timestamp: item.created_at,
            tone: "blue",
            badge: { label: item.event ?? item.log_name, variant: "secondary" },
        }),
    );

    return (
        <AdminLayout>
            <Head title={t("Administration — Tableau de bord")} />

            <GradientCard variant="hero" className="mb-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <AnimatedHeart
                                size="sm"
                                intensity="minimal"
                                variant="light"
                                showEcg
                                showHalo={false}
                            />
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
                                <Shield className="h-3.5 w-3.5 text-[#38BDF8]" />
                                {t("Console de pilotage SaaS")}
                            </span>
                        </div>
                        <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                            {t("Administration Cardio Rehab")}
                        </h1>
                        <p className="mt-1 text-sm text-blue-100/90">
                            {t(
                                "Supervision analytique des établissements, équipes médicales, programmes et journaux d’audit.",
                            )}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                        <Button
                            asChild
                            className="bg-white text-[#123D73] shadow-md hover:bg-blue-50 hover:text-[#123D73]"
                        >
                            <Link href="/admin/users">
                                {t("Gérer les utilisateurs")}
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                        >
                            <Link href="/admin/settings">
                                {t("Paramètres")}
                            </Link>
                        </Button>
                    </div>
                </div>
            </GradientCard>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <HealthMetricCard
                    title={t("Utilisateurs")}
                    value={stats.total_users}
                    subtitle={t("{{count}} cardiologue(s)", {
                        count: stats.total_cardiologists,
                    })}
                    icon={<Users className="h-5 w-5" />}
                    accent="blue"
                    delay={0.04}
                />
                <HealthMetricCard
                    title={t("Patients actifs")}
                    value={stats.active_patients}
                    subtitle={t("{{count}} programme(s) actif(s)", {
                        count: stats.active_programs,
                    })}
                    icon={<UserCheck className="h-5 w-5" />}
                    accent="green"
                    delay={0.08}
                />
                <HealthMetricCard
                    title={t("Établissements")}
                    value={stats.active_establishments}
                    subtitle={t("{{count}} séance(s) réalisée(s)", {
                        count: stats.completed_sessions,
                    })}
                    icon={<Building2 className="h-5 w-5" />}
                    accent="cyan"
                    delay={0.12}
                />
                <HealthMetricCard
                    title={t("Alertes ouvertes")}
                    value={stats.open_alerts}
                    subtitle={t("Suivies par les cardiologues")}
                    icon={<AlertTriangle className="h-5 w-5" />}
                    accent={stats.open_alerts > 0 ? "amber" : "green"}
                    delay={0.16}
                />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <AnimatedChart
                    title={t("Séances réalisées (14 derniers jours)")}
                    description={t(
                        "Volume quotidien de séances validées par les patients",
                    )}
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={sessionsByDay}
                            margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                        >
                            <defs>
                                <linearGradient
                                    id="adminSessionsFill"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="5%"
                                        stopColor="#2563EB"
                                        stopOpacity={0.32}
                                    />
                                    <stop
                                        offset="55%"
                                        stopColor="#38BDF8"
                                        stopOpacity={0.12}
                                    />
                                    <stop
                                        offset="95%"
                                        stopColor="#38BDF8"
                                        stopOpacity={0}
                                    />
                                </linearGradient>
                            </defs>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#E2E8F0"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="date"
                                tick={{ fontSize: 12, fill: "#64748B" }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                allowDecimals={false}
                                tick={{ fontSize: 12, fill: "#64748B" }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip
                                contentStyle={CARDIO_CHART_TOOLTIP_STYLE}
                            />
                            <Area
                                type="monotone"
                                dataKey="sessions"
                                name={t("Séances")}
                                stroke="#2563EB"
                                strokeWidth={2.5}
                                fill="url(#adminSessionsFill)"
                                activeDot={{
                                    r: 5,
                                    fill: "#38BDF8",
                                    stroke: "#FFFFFF",
                                    strokeWidth: 2,
                                }}
                                animationDuration={700}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </AnimatedChart>

                <AnimatedChart
                    title={t("Répartition des comptes par rôle")}
                    description={t(
                        "Distribution des accès actifs sur la plateforme",
                    )}
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={usersByRole}
                            margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                        >
                            <defs>
                                <linearGradient
                                    id="adminRoleBar"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop offset="0%" stopColor="#2563EB" />
                                    <stop offset="100%" stopColor="#38BDF8" />
                                </linearGradient>
                            </defs>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#E2E8F0"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="role"
                                tick={{ fontSize: 11, fill: "#64748B" }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                allowDecimals={false}
                                tick={{ fontSize: 12, fill: "#64748B" }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip
                                contentStyle={CARDIO_CHART_TOOLTIP_STYLE}
                            />
                            <Bar
                                dataKey="count"
                                name={t("Comptes")}
                                fill="url(#adminRoleBar)"
                                radius={[10, 10, 0, 0]}
                                animationDuration={700}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </AnimatedChart>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
                <SectionReveal delay={0.14} className="lg:col-span-2">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100/80 pb-4">
                            <div>
                                <CardTitle>
                                    {t("Journal d’activité récent")}
                                </CardTitle>
                                <CardDescription>
                                    {t(
                                        "Dernières opérations auditées sur la plateforme.",
                                    )}
                                </CardDescription>
                            </div>
                            <Button asChild variant="outline" size="sm">
                                <Link href="/admin/activity-logs">
                                    {t("Voir tout")}
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="pt-5">
                            <ActivityTimeline
                                items={timelineItems}
                                emptyMessage={t(
                                    "Aucune activité enregistrée pour le moment.",
                                )}
                            />
                        </CardContent>
                    </Card>
                </SectionReveal>

                <SectionReveal delay={0.2}>
                    <Card>
                        <CardHeader className="border-b border-slate-100/80 pb-4">
                            <CardTitle>{t("Accès rapides")}</CardTitle>
                            <CardDescription>
                                {t("Raccourcis de gestion quotidienne.")}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2.5 pt-5">
                            <Button
                                asChild
                                variant="outline"
                                className="w-full justify-start"
                            >
                                <Link href="/admin/cardiologists">
                                    <Stethoscope className="h-4 w-4 text-[#2563EB]" />
                                    {t("Gérer les cardiologues")}
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="w-full justify-start"
                            >
                                <Link href="/admin/establishments">
                                    <Building2 className="h-4 w-4 text-[#2563EB]" />
                                    {t("Gérer les établissements")}
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="w-full justify-start"
                            >
                                <Link href="/admin/documents">
                                    <ClipboardCheck className="h-4 w-4 text-[#2563EB]" />
                                    {t("Catalogue d’exercices")}
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="w-full justify-start"
                            >
                                <Link href="/admin/settings">
                                    <Activity className="h-4 w-4 text-[#2563EB]" />
                                    {t("Seuils cliniques & paramètres")}
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </SectionReveal>
            </div>
        </AdminLayout>
    );
}
