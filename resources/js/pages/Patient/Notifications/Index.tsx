import { Head, router } from "@inertiajs/react";
import { Bell, CheckCheck } from "lucide-react";
import { AnimatedNotification } from "@/components/cardio/AnimatedNotification";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { PatientLayout } from "@/layouts/PatientLayout";
import { useTranslation } from "@/lib/i18n";

interface NotificationRow {
    id: string;
    title: string;
    message: string;
    priority: string;
    action_url: string | null;
    read_at: string | null;
    created_at: string;
}

export default function PatientNotificationsIndex({
    notifications,
    unreadNotificationsCount,
}: {
    notifications: NotificationRow[];
    unreadNotificationsCount: number;
}) {
    const { t } = useTranslation();

    return (
        <PatientLayout unreadNotificationsCount={unreadNotificationsCount}>
            <Head title={t("Mes notifications")} />

            <PageHeader
                title="Mes notifications"
                description="Rappels de séances, alertes et messages de votre équipe médicale."
                actions={
                    unreadNotificationsCount > 0 ? (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                                router.post("/patient/notifications/read-all")
                            }
                        >
                            <CheckCheck className="h-4 w-4" />
                            {t("Tout marquer comme lu")}
                        </Button>
                    ) : undefined
                }
            />

            {notifications.length === 0 ? (
                <EmptyState
                    icon={<Bell className="h-6 w-6" />}
                    title="Aucune notification"
                    description="Vos rappels de séances et recommandations apparaîtront ici."
                />
            ) : (
                <div className="space-y-3">
                    {notifications.map((item, idx) => (
                        <AnimatedNotification
                            key={item.id}
                            index={idx}
                            title={item.title}
                            message={item.message}
                            timestamp={item.created_at}
                            unread={!item.read_at}
                            priority={item.priority}
                            actionUrl={item.action_url}
                            actionLabel={t("Voir")}
                        />
                    ))}
                </div>
            )}
        </PatientLayout>
    );
}
