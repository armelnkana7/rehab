import { Head, Link } from "@inertiajs/react";
import { CalendarHeart, CheckCircle2, Clock, Play } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PatientLayout } from "@/layouts/PatientLayout";
import { useTranslation } from "@/lib/i18n";

interface PatientProgramProps {
    program: {
        id: number;
        title: string;
        description: string | null;
        objectives: string | null;
        duration_weeks: number;
        sessions_per_week: number;
        starts_at: string | null;
        ends_at: string | null;
    } | null;
    upcomingSessions: Array<{
        id: number;
        title: string;
        scheduled_date: string;
        is_today: boolean;
        estimated_duration_minutes: number;
        target_intensity_label: string;
        status_label: string;
        exercises: Array<{
            id: number;
            name: string;
            duration_minutes: number;
        }>;
    }>;
    calendarSessions: Array<{
        id: number;
        title: string;
        iso_date: string;
        scheduled_date: string;
        status: string;
        status_label: string;
    }>;
    history: Array<{
        id: number;
        title: string;
        started_at: string | null;
        duration_minutes: number;
        borg_score: number | null;
        status_label: string;
    }>;
    unreadNotificationsCount: number;
}

export default function PatientProgramIndex({
    program,
    upcomingSessions,
    calendarSessions,
    history,
    unreadNotificationsCount,
}: PatientProgramProps) {
    const { t } = useTranslation();

    return (
        <PatientLayout unreadNotificationsCount={unreadNotificationsCount}>
            <Head title={t("Mon programme de réadaptation")} />

            <PageHeader
                title="Mon programme de réadaptation"
                description={
                    program
                        ? program.title
                        : t(
                              "Planning de vos séances prescrites par votre cardiologue.",
                          )
                }
            />

            {!program ? (
                <EmptyState
                    icon={<CalendarHeart className="h-6 w-6" />}
                    title="Aucun programme actif pour le moment"
                    description="Votre cardiologue préparera prochainement votre programme personnalisé."
                />
            ) : (
                <Tabs defaultValue="upcoming">
                    <TabsList className="mb-5">
                        <TabsTrigger value="upcoming">
                            {t("Séances à réaliser ({{count}})", {
                                count: upcomingSessions.length,
                            })}
                        </TabsTrigger>
                        <TabsTrigger value="calendar">
                            {t("Calendrier ({{count}})", {
                                count: calendarSessions.length,
                            })}
                        </TabsTrigger>
                        <TabsTrigger value="history">
                            {t("Historique ({{count}})", {
                                count: history.length,
                            })}
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="upcoming" className="space-y-4">
                        {upcomingSessions.length === 0 ? (
                            <EmptyState
                                icon={
                                    <CheckCircle2 className="h-6 w-6 text-[#16A34A]" />
                                }
                                title="Toutes vos séances planifiées sont terminées !"
                                description="Félicitations pour votre régularité. Votre cardiologue pourra prolonger votre programme."
                            />
                        ) : (
                            upcomingSessions.map((session) => (
                                <Card
                                    key={session.id}
                                    className={
                                        session.is_today
                                            ? "border-[#2563EB] ring-1 ring-[#2563EB]/20"
                                            : undefined
                                    }
                                >
                                    <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <CardTitle>
                                                    {session.title}
                                                </CardTitle>
                                                {session.is_today && (
                                                    <Badge variant="default">
                                                        {t("Aujourd’hui")}
                                                    </Badge>
                                                )}
                                            </div>
                                            <CardDescription className="mt-1 flex flex-wrap items-center gap-3">
                                                <span>
                                                    {t("Prévue le {{date}}", {
                                                        date: session.scheduled_date,
                                                    })}
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    {
                                                        session.estimated_duration_minutes
                                                    }{" "}
                                                    min
                                                </span>
                                                <span>
                                                    {t(
                                                        "Intensité : {{label}}",
                                                        {
                                                            label: session.target_intensity_label,
                                                        },
                                                    )}
                                                </span>
                                            </CardDescription>
                                        </div>
                                        <Button asChild size="lg">
                                            <Link
                                                href={`/patient/program/sessions/${session.id}`}
                                            >
                                                <Play className="h-4 w-4" />
                                                {t("Démarrer la séance")}
                                            </Link>
                                        </Button>
                                    </CardHeader>
                                    {session.exercises.length > 0 && (
                                        <CardContent>
                                            <div className="flex flex-wrap gap-2">
                                                {session.exercises.map((ex) => (
                                                    <Badge
                                                        key={ex.id}
                                                        variant="secondary"
                                                    >
                                                        {ex.name} (
                                                        {ex.duration_minutes}{" "}
                                                        min)
                                                    </Badge>
                                                ))}
                                            </div>
                                        </CardContent>
                                    )}
                                </Card>
                            ))
                        )}
                    </TabsContent>

                    <TabsContent value="calendar">
                        <Card className="p-5">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                {calendarSessions.map((item) => (
                                    <Link
                                        key={item.id}
                                        href={`/patient/program/sessions/${item.id}`}
                                        className={`flex flex-col justify-between gap-2 rounded-xl border p-4 transition hover:shadow-xs ${
                                            item.status === "completed"
                                                ? "border-green-200 bg-green-50/60"
                                                : "border-slate-200 bg-white hover:border-[#2563EB]"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-bold text-[#123D73]">
                                                {item.scheduled_date}
                                            </span>
                                            <Badge
                                                variant={
                                                    item.status === "completed"
                                                        ? "success"
                                                        : "secondary"
                                                }
                                            >
                                                {item.status_label}
                                            </Badge>
                                        </div>
                                        <p className="text-sm font-semibold text-[#172554]">
                                            {item.title}
                                        </p>
                                    </Link>
                                ))}
                            </div>
                        </Card>
                    </TabsContent>

                    <TabsContent value="history">
                        <Card className="divide-y divide-slate-100">
                            {history.length === 0 ? (
                                <p className="p-8 text-center text-sm text-[#64748B]">
                                    {t(
                                        "Aucune séance réalisée pour le moment.",
                                    )}
                                </p>
                            ) : (
                                history.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center"
                                    >
                                        <div>
                                            <p className="font-semibold text-base text-[#172554]">
                                                {item.title}
                                            </p>
                                            <p className="text-sm text-[#64748B]">
                                                {item.started_at} •{" "}
                                                {item.duration_minutes} min
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {item.borg_score !== null && (
                                                <Badge variant="secondary">
                                                    Borg {item.borg_score}/20
                                                </Badge>
                                            )}
                                            <Badge variant="success">
                                                {item.status_label}
                                            </Badge>
                                        </div>
                                    </div>
                                ))
                            )}
                        </Card>
                    </TabsContent>
                </Tabs>
            )}
        </PatientLayout>
    );
}
