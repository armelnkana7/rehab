import { Head } from '@inertiajs/react';
import { Activity, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { AnimatedChart, CARDIO_CHART_TOOLTIP_STYLE } from '@/components/cardio/AnimatedChart';
import { HealthMetricCard } from '@/components/cardio/HealthMetricCard';
import { PageHeader } from '@/components/shared/PageHeader';
import { PatientLayout } from '@/layouts/PatientLayout';

interface PatientProgressProps {
    summary: {
        adherence: number;
        completed_sessions: number;
        total_minutes: number;
        average_borg: number | null;
    };
    charts: {
        metrics: Array<{ date: string; weight: number | null; fatigue: number | null; dyspnea: number | null }>;
        vitals: Array<{ date: string; hr: number | null; systolic: number | null; diastolic: number | null }>;
        borg: Array<{ date: string; borg: number | null; duration: number }>;
    };
    unreadNotificationsCount: number;
}

export default function PatientProgressIndex({
    summary,
    charts,
    unreadNotificationsCount,
}: PatientProgressProps) {
    return (
        <PatientLayout unreadNotificationsCount={unreadNotificationsCount}>
            <Head title="Ma progression" />

            <PageHeader
                title="Ma progression"
                description="Suivez l’évolution de vos performances, de votre observance et de vos constantes."
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <HealthMetricCard
                    title="Observance"
                    value={summary.adherence}
                    unit="%"
                    icon={<TrendingUp className="h-5 w-5" />}
                    accent={summary.adherence >= 75 ? 'green' : 'amber'}
                    delay={0.04}
                />
                <HealthMetricCard
                    title="Séances terminées"
                    value={summary.completed_sessions}
                    icon={<CheckCircle2 className="h-5 w-5" />}
                    accent="green"
                    delay={0.08}
                />
                <HealthMetricCard
                    title="Temps actif cumulé"
                    value={summary.total_minutes}
                    unit="min"
                    icon={<Clock className="h-5 w-5" />}
                    accent="cyan"
                    delay={0.12}
                />
                <HealthMetricCard
                    title="Borg moyen"
                    value={summary.average_borg !== null ? summary.average_borg : '—'}
                    unit={summary.average_borg !== null ? '/ 20' : undefined}
                    decimals={1}
                    subtitle="Zone cible : 11 – 14"
                    icon={<Activity className="h-5 w-5" />}
                    accent="blue"
                    delay={0.16}
                />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <AnimatedChart
                    title="Évolution de mon poids (kg)"
                    description="Suivi pondéral quotidien"
                    isEmpty={charts.metrics.length === 0}
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={charts.metrics}>
                            <defs>
                                <linearGradient id="patientWeightFill" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                                    <stop offset="95%" stopColor="#38BDF8" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                            <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                            <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={CARDIO_CHART_TOOLTIP_STYLE} />
                            <Area
                                type="monotone"
                                dataKey="weight"
                                name="Poids (kg)"
                                stroke="#2563EB"
                                strokeWidth={2.5}
                                fill="url(#patientWeightFill)"
                                activeDot={{ r: 5, fill: '#38BDF8', stroke: '#FFFFFF', strokeWidth: 2 }}
                                animationDuration={700}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </AnimatedChart>

                <AnimatedChart
                    title="Tension artérielle & Pouls"
                    description="Évolution de vos constantes au repos"
                    isEmpty={charts.vitals.length === 0}
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={charts.vitals}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                            <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={CARDIO_CHART_TOOLTIP_STYLE} />
                            <Legend />
                            <Line type="monotone" dataKey="systolic" name="Systolique" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3 }} animationDuration={700} />
                            <Line type="monotone" dataKey="diastolic" name="Diastolique" stroke="#38BDF8" strokeWidth={2} dot={{ r: 3 }} animationDuration={700} />
                            <Line type="monotone" dataKey="hr" name="Pouls (bpm)" stroke="#16A34A" strokeWidth={2} dot={{ r: 3 }} animationDuration={700} />
                        </LineChart>
                    </ResponsiveContainer>
                </AnimatedChart>

                <AnimatedChart
                    title="Effort perçu en séance (Borg)"
                    description="Échelle 6 à 20 — zone cible habituelle 11 à 14"
                    isEmpty={charts.borg.length === 0}
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={charts.borg}>
                            <defs>
                                <linearGradient id="patientBorgFill" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#123D73" stopOpacity={0.28} />
                                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                            <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                            <YAxis domain={[6, 20]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={CARDIO_CHART_TOOLTIP_STYLE} />
                            <Area
                                type="monotone"
                                dataKey="borg"
                                name="Score de Borg"
                                stroke="#123D73"
                                strokeWidth={2.5}
                                fill="url(#patientBorgFill)"
                                animationDuration={700}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </AnimatedChart>

                <AnimatedChart
                    title="Fatigue & Essoufflement (0–10)"
                    description="Ressenti quotidien déclaré"
                    isEmpty={charts.metrics.length === 0}
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={charts.metrics}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                            <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                            <YAxis domain={[0, 10]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={CARDIO_CHART_TOOLTIP_STYLE} />
                            <Legend />
                            <Line type="monotone" dataKey="fatigue" name="Fatigue" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 3 }} animationDuration={700} />
                            <Line type="monotone" dataKey="dyspnea" name="Essoufflement" stroke="#DC2626" strokeWidth={2} dot={{ r: 3 }} animationDuration={700} />
                        </LineChart>
                    </ResponsiveContainer>
                </AnimatedChart>
            </div>
        </PatientLayout>
    );
}
