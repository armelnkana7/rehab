import { Head, Link } from '@inertiajs/react';
import { Activity, AlertTriangle, ArrowRight, CheckCircle2, ClipboardCheck, TrendingUp, Users } from 'lucide-react';
import { ActivityTimeline, type ActivityTimelineItem } from '@/components/cardio/ActivityTimeline';
import { AnimatedHeart } from '@/components/cardio/AnimatedHeart';
import { CardioProgress } from '@/components/cardio/CardioProgress';
import { GradientCard } from '@/components/cardio/GradientCard';
import { HealthMetricCard } from '@/components/cardio/HealthMetricCard';
import { PatientStatusIndicator } from '@/components/cardio/PatientStatusIndicator';
import { PulseIndicator } from '@/components/cardio/PulseIndicator';
import { SectionReveal } from '@/components/cardio/SectionReveal';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CardiologistLayout } from '@/layouts/CardiologistLayout';

interface CardiologistDashboardProps {
    stats: {
        total_patients: number;
        active_patients: number;
        attention_patients: number;
        open_alerts: number;
        average_adherence: number;
        completed_sessions: number;
    };
    priorityAlerts: Array<{
        id: number;
        patient_id: number;
        patient_name: string;
        title: string;
        message: string;
        priority: string;
        priority_label: string;
        status_label: string;
        created_at: string;
    }>;
    recentSessions: Array<{
        id: number;
        patient_id: number;
        patient_name: string;
        title: string;
        borg_score: number | null;
        duration_minutes: number;
        status_label: string;
        started_at: string;
    }>;
    openAlertsCount: number;
    unreadNotificationsCount: number;
}

const initials = (name: string) =>
    name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() ?? '')
        .join('');

const priorityVariant = (priority: string): 'danger' | 'warning' | 'secondary' | 'muted' => {
    if (priority === 'critical') return 'danger';
    if (priority === 'high') return 'warning';
    if (priority === 'medium') return 'secondary';
    return 'muted';
};

export default function CardiologistDashboard({
    stats,
    priorityAlerts,
    recentSessions,
    openAlertsCount,
    unreadNotificationsCount,
}: CardiologistDashboardProps) {
    const timelineItems: ActivityTimelineItem[] = recentSessions.map((session) => ({
        id: session.id,
        title: session.patient_name,
        subtitle: `${session.title} • ${session.duration_minutes} min`,
        timestamp: session.started_at,
        href: `/cardiologist/patients/${session.patient_id}`,
        tone: session.borg_score !== null && session.borg_score >= 16 ? 'red' : 'blue',
        badge:
            session.borg_score !== null
                ? {
                      label: `Borg ${session.borg_score}/20`,
                      variant: session.borg_score >= 16 ? 'danger' : 'secondary',
                  }
                : { label: session.status_label, variant: 'success' },
    }));

    return (
        <CardiologistLayout
            openAlertsCount={openAlertsCount}
            unreadNotificationsCount={unreadNotificationsCount}
        >
            <Head title="Tableau de bord Cardiologue" />

            {/* Bandeau clinique premium */}
            <GradientCard variant="hero" className="mb-6">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-3">
                            <AnimatedHeart size="sm" intensity="minimal" variant="light" showEcg showHalo={false} />
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
                                <PulseIndicator tone={stats.open_alerts > 0 ? 'amber' : 'green'} />
                                Poste de télésuivi cardiologique
                            </span>
                        </div>

                        <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                            Tableau de bord clinique
                        </h1>
                        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-blue-100/90 sm:text-base">
                            Supervisez votre file active de {stats.total_patients} patient(s), traitez les alertes
                            prioritaires et suivez l’observance des programmes.
                        </p>

                        <div className="mt-5 flex flex-wrap gap-3">
                            <Button
                                asChild
                                className="bg-white text-[#123D73] shadow-md hover:bg-blue-50 hover:text-[#123D73]"
                            >
                                <Link href="/cardiologist/patients">
                                    <Users className="h-4 w-4" />
                                    Mes patients
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                            >
                                <Link href="/cardiologist/programs">
                                    <ClipboardCheck className="h-4 w-4" />
                                    Programmes
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-4 self-start rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm lg:self-center">
                        <CardioProgress
                            value={stats.average_adherence}
                            size={106}
                            strokeWidth={9}
                            tone="light"
                            sublabel="Observance"
                        />
                        <div className="space-y-1 text-xs text-blue-100">
                            <p className="text-sm font-semibold text-white">File active</p>
                            <p>{stats.active_patients} patient(s) actif(s)</p>
                            <p>{stats.completed_sessions} séance(s) validée(s)</p>
                        </div>
                    </div>
                </div>
            </GradientCard>

            {/* KPI cliniques animés */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <HealthMetricCard
                    title="Patients suivis"
                    value={stats.total_patients}
                    subtitle={`${stats.active_patients} actifs en programme`}
                    icon={<Users className="h-5 w-5" />}
                    accent="blue"
                    delay={0.04}
                />
                <HealthMetricCard
                    title="Attention particulière"
                    value={stats.attention_patients}
                    subtitle={`${stats.open_alerts} alerte(s) ouverte(s)`}
                    icon={<AlertTriangle className="h-5 w-5" />}
                    accent={stats.open_alerts > 0 ? 'amber' : 'green'}
                    badge={{
                        label: stats.open_alerts > 0 ? 'Action requise' : 'Tout est calme',
                        variant: stats.open_alerts > 0 ? 'warning' : 'success',
                    }}
                    delay={0.08}
                />
                <HealthMetricCard
                    title="Observance moyenne"
                    value={stats.average_adherence}
                    unit="%"
                    subtitle={`${stats.completed_sessions} séances réalisées`}
                    icon={<TrendingUp className="h-5 w-5" />}
                    accent={stats.average_adherence >= 75 ? 'green' : 'cyan'}
                    delay={0.12}
                />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Alertes prioritaires hiérarchisées */}
                <SectionReveal delay={0.12}>
                    <Card className="h-full">
                        <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-slate-100/80 pb-4">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] ring-1 ring-amber-200">
                                    <AlertTriangle className="h-4 w-4" />
                                </div>
                                <div>
                                    <CardTitle>Alertes prioritaires</CardTitle>
                                    <CardDescription>Classées par niveau de criticité clinique.</CardDescription>
                                </div>
                            </div>
                            <Button asChild variant="ghost" size="sm">
                                <Link href="/cardiologist/alerts">
                                    Tout voir <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="pt-5">
                            {priorityAlerts.length === 0 ? (
                                <div className="flex flex-col items-center rounded-2xl border border-dashed border-green-200 bg-green-50/40 py-10 text-center">
                                    <CheckCircle2 className="h-9 w-9 text-[#16A34A]" />
                                    <p className="mt-2.5 text-sm font-semibold text-[#172554]">Aucune alerte ouverte</p>
                                    <p className="mt-1 text-xs text-[#64748B]">
                                        Tous vos patients sont actuellement dans leurs zones cibles.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {priorityAlerts.map((alert) => (
                                        <div
                                            key={alert.id}
                                            className="flex flex-col gap-2.5 rounded-xl border border-slate-200/80 bg-white p-4 transition hover:border-[#60A5FA]/50 hover:shadow-xs"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex min-w-0 items-center gap-2.5">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarFallback className="text-xs">
                                                            {initials(alert.patient_name)}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <Link
                                                        href={`/cardiologist/patients/${alert.patient_id}`}
                                                        className="truncate text-sm font-semibold text-[#172554] hover:text-[#2563EB]"
                                                    >
                                                        {alert.patient_name}
                                                    </Link>
                                                </div>
                                                <Badge variant={priorityVariant(alert.priority)}>
                                                    {alert.priority_label}
                                                </Badge>
                                            </div>
                                            <p className="text-sm font-medium text-[#123D73]">{alert.title}</p>
                                            <p className="text-xs leading-relaxed text-[#64748B]">{alert.message}</p>
                                            <div className="flex items-center justify-between pt-1">
                                                <span className="text-[11px] text-slate-400">{alert.created_at}</span>
                                                <PatientStatusIndicator
                                                    status={alert.priority === 'critical' ? 'critical' : 'attention'}
                                                    label={alert.status_label}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </SectionReveal>

                {/* Timeline d'activité des patients */}
                <SectionReveal delay={0.18}>
                    <Card className="h-full">
                        <CardHeader className="border-b border-slate-100/80 pb-4">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-[#2563EB]">
                                    <Activity className="h-4 w-4" />
                                </div>
                                <div>
                                    <CardTitle>Timeline d’activité</CardTitle>
                                    <CardDescription>Dernières séances validées par vos patients.</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-5">
                            <ActivityTimeline
                                items={timelineItems}
                                emptyMessage="Aucune séance réalisée récemment."
                            />
                        </CardContent>
                    </Card>
                </SectionReveal>
            </div>
        </CardiologistLayout>
    );
}
