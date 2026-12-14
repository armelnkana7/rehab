import { Head, Link, router, useForm } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Pagination } from '@/components/shared/Pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { CardiologistLayout } from '@/layouts/CardiologistLayout';
import type { PaginatedResponse } from '@/types';

interface AlertRow {
    id: number;
    patient_id: number;
    patient_name: string;
    type_label: string;
    priority: string;
    priority_label: string;
    status: string;
    status_label: string;
    title: string;
    message: string;
    cardiologist_comment: string;
    action_taken: string;
    resolved_at: string | null;
    created_at: string;
}

interface AlertsIndexProps {
    alerts: PaginatedResponse<AlertRow>;
    filters: { status: string; priority: string };
    statuses: Array<{ value: string; label: string }>;
    priorities: Array<{ value: string; label: string }>;
}

const priorityBadge = (priority: string): 'danger' | 'warning' | 'secondary' | 'muted' => {
    if (priority === 'critical') return 'danger';
    if (priority === 'high') return 'warning';
    if (priority === 'medium') return 'secondary';
    return 'muted';
};

export default function CardiologistAlertsIndex({ alerts, filters, statuses, priorities }: AlertsIndexProps) {
    const [selectedAlert, setSelectedAlert] = useState<AlertRow | null>(null);

    const form = useForm({
        status: 'acknowledged',
        cardiologist_comment: '',
        action_taken: '',
    });

    const openHandleModal = (alert: AlertRow) => {
        setSelectedAlert(alert);
        form.setData({
            status: alert.status === 'open' ? 'acknowledged' : alert.status,
            cardiologist_comment: alert.cardiologist_comment,
            action_taken: alert.action_taken,
        });
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (!selectedAlert) return;
        form.put(`/cardiologist/alerts/${selectedAlert.id}`, {
            onSuccess: () => setSelectedAlert(null),
        });
    };

    return (
        <CardiologistLayout>
            <Head title="Alertes cliniques" />

            <PageHeader
                title="Alertes cliniques"
                description="Suivez et traitez les dépassements de seuils et symptômes signalés par vos patients."
                breadcrumbs={[{ label: 'Cardiologue', href: '/cardiologist/dashboard' }, { label: 'Alertes cliniques' }]}
            />

            <Card className="mb-5 p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-lg">
                    <Select
                        value={filters.status}
                        onValueChange={(v) =>
                            router.get('/cardiologist/alerts', { status: v, priority: filters.priority }, { preserveState: true, replace: true })
                        }
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Statut" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous les statuts</SelectItem>
                            {statuses.map((s) => (
                                <SelectItem key={s.value} value={s.value}>
                                    {s.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select
                        value={filters.priority}
                        onValueChange={(v) =>
                            router.get('/cardiologist/alerts', { status: filters.status, priority: v }, { preserveState: true, replace: true })
                        }
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Priorité" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Toutes les priorités</SelectItem>
                            {priorities.map((p) => (
                                <SelectItem key={p.value} value={p.value}>
                                    {p.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </Card>

            {alerts.data.length === 0 ? (
                <EmptyState
                    icon={<CheckCircle2 className="h-6 w-6 text-[#16A34A]" />}
                    title="Aucune alerte à afficher"
                    description="Aucune alerte ne correspond à vos filtres actuels."
                />
            ) : (
                <div className="space-y-3">
                    {alerts.data.map((alert) => (
                        <Card key={alert.id}>
                            <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start">
                                <div className="min-w-0 space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge variant={priorityBadge(alert.priority)}>{alert.priority_label}</Badge>
                                        <Badge variant={alert.status === 'resolved' ? 'success' : 'outline'}>
                                            {alert.status_label}
                                        </Badge>
                                        <span className="text-xs text-[#64748B]">{alert.created_at}</span>
                                    </div>
                                    <p className="text-base font-semibold text-[#172554]">
                                        <Link
                                            href={`/cardiologist/patients/${alert.patient_id}`}
                                            className="hover:text-[#2563EB]"
                                        >
                                            {alert.patient_name}
                                        </Link>{' '}
                                        — {alert.title}
                                    </p>
                                    <p className="text-sm text-[#64748B]">{alert.message}</p>
                                    {alert.action_taken && (
                                        <p className="text-xs text-[#123D73]">
                                            <span className="font-semibold">Action :</span> {alert.action_taken}
                                        </p>
                                    )}
                                </div>
                                <div className="flex shrink-0 flex-wrap gap-2">
                                    <Button asChild variant="outline" size="sm">
                                        <Link href={`/cardiologist/patients/${alert.patient_id}`}>Dossier</Link>
                                    </Button>
                                    <Button type="button" size="sm" onClick={() => openHandleModal(alert)}>
                                        <AlertTriangle className="h-4 w-4" />
                                        Traiter
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            <Pagination links={alerts.links} from={alerts.from} to={alerts.to} total={alerts.total} />

            <Dialog open={selectedAlert !== null} onOpenChange={(open) => !open && setSelectedAlert(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Traiter l’alerte — {selectedAlert?.patient_name}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Statut de traitement</Label>
                            <Select value={form.data.status} onValueChange={(v) => form.setData('status', v)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {statuses.map((s) => (
                                        <SelectItem key={s.value} value={s.value}>
                                            {s.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="a-comment">Commentaire clinique</Label>
                            <Textarea
                                id="a-comment"
                                value={form.data.cardiologist_comment}
                                onChange={(e) => form.setData('cardiologist_comment', e.target.value)}
                                placeholder="Analyse médicale..."
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="a-action">Action entreprise</Label>
                            <Textarea
                                id="a-action"
                                value={form.data.action_taken}
                                onChange={(e) => form.setData('action_taken', e.target.value)}
                                placeholder="Ex : Appel téléphonique, ajustement diurétique, téléconsultation..."
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setSelectedAlert(null)}>
                                Annuler
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                Enregistrer
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </CardiologistLayout>
    );
}
