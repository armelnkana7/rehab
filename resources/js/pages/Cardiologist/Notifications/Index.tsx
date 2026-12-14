import { Head, router } from '@inertiajs/react';
import { Bell, CheckCheck } from 'lucide-react';
import { AnimatedNotification } from '@/components/cardio/AnimatedNotification';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { CardiologistLayout } from '@/layouts/CardiologistLayout';

interface NotificationRow {
    id: string;
    title: string;
    message: string;
    priority: string;
    action_url: string | null;
    read_at: string | null;
    created_at: string;
}

export default function CardiologistNotificationsIndex({ notifications }: { notifications: NotificationRow[] }) {
    return (
        <CardiologistLayout>
            <Head title="Notifications" />

            <PageHeader
                title="Notifications cliniques"
                description="Alertes automatiques et événements importants de votre file active."
                breadcrumbs={[{ label: 'Cardiologue', href: '/cardiologist/dashboard' }, { label: 'Notifications' }]}
                actions={
                    notifications.length > 0 ? (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => router.post('/cardiologist/notifications/read-all')}
                        >
                            <CheckCheck className="h-4 w-4" />
                            Tout marquer comme lu
                        </Button>
                    ) : undefined
                }
            />

            {notifications.length === 0 ? (
                <EmptyState
                    icon={<Bell className="h-6 w-6" />}
                    title="Aucune notification"
                    description="Vous serez averti ici dès qu’une alerte clinique ou une activité importante survient."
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
                        />
                    ))}
                </div>
            )}
        </CardiologistLayout>
    );
}
