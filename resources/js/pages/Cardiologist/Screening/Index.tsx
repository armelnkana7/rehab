import { Head, router, useForm } from '@inertiajs/react';
import { ClipboardList, Plus } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Pagination } from '@/components/shared/Pagination';
import { type ResponsiveColumnDef, ResponsiveDataTable } from '@/components/shared/ResponsiveDataTable';
import { StatCard } from '@/components/shared/StatCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { CardiologistLayout } from '@/layouts/CardiologistLayout';
import type { PaginatedResponse } from '@/types';

interface ScreeningRow {
    id: number;
    site: string;
    screening_number: string;
    screened_at: string;
    is_eligible: boolean;
    is_solicited: boolean;
    is_accepted: boolean;
    participant_code: string | null;
    non_inclusion_reason: number | null;
    observations: string | null;
}

const REASONS: Record<number, string> = {
    1: 'NYHA III-IV',
    2: 'Instabilité clinique',
    3: 'Limitation fonctionnelle',
    4: 'Pas de téléphone compatible',
    5: 'Réadaptation récente (< 6 mois)',
    6: 'Autre essai en cours',
    7: 'Refus du patient',
    8: 'Autre',
};

export default function ScreeningIndex({
    logs,
    stats,
    filters,
    patients,
}: {
    logs: PaginatedResponse<ScreeningRow>;
    stats: { total: number; eligible: number; solicited: number; accepted: number };
    filters: { site: string };
    patients: Array<{ id: number; participant_code: string | null }>;
}) {
    const [open, setOpen] = useState(false);

    const form = useForm({
        site: 'HGY',
        screening_number: '',
        screened_at: new Date().toISOString().slice(0, 10),
        is_eligible: true,
        is_solicited: true,
        is_accepted: true,
        patient_profile_id: '',
        non_inclusion_reason: '',
        observations: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/cardiologist/screening', {
            onSuccess: () => {
                setOpen(false);
                form.reset('screening_number', 'observations');
            },
        });
    };

    const columns: ResponsiveColumnDef<ScreeningRow>[] = [
        { accessorKey: 'screening_number', header: 'N° Screening' },
        { accessorKey: 'site', header: 'Site', cell: ({ row }) => <Badge variant="secondary">{row.original.site}</Badge> },
        { accessorKey: 'screened_at', header: 'Date' },
        {
            accessorKey: 'is_eligible',
            header: 'Éligible',
            cell: ({ row }) => (
                <Badge variant={row.original.is_eligible ? 'success' : 'muted'}>
                    {row.original.is_eligible ? 'Oui' : 'Non'}
                </Badge>
            ),
        },
        {
            accessorKey: 'is_accepted',
            header: 'Inclus',
            cell: ({ row }) =>
                row.original.participant_code ? (
                    <Badge variant="default">{row.original.participant_code}</Badge>
                ) : (
                    <span className="text-xs text-[#64748B]">
                        {row.original.non_inclusion_reason ? REASONS[row.original.non_inclusion_reason] : '—'}
                    </span>
                ),
        },
    ];

    return (
        <CardiologistLayout>
            <Head title="Registre de Screening" />

            <PageHeader
                title="Registre de Screening (Annexe CRF)"
                description="Suivi des patients évalués par site (HGY, HCY, CHUY) pour le diagramme de flux."
                breadcrumbs={[{ label: 'Cardiologue', href: '/cardiologist/dashboard' }, { label: 'Screening' }]}
                actions={
                    <Button type="button" onClick={() => setOpen(true)}>
                        <Plus className="h-4 w-4" />
                        Nouveau screening
                    </Button>
                }
            />

            <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard title="Évalués" value={stats.total} />
                <StatCard title="Éligibles" value={stats.eligible} tone="primary" />
                <StatCard title="Sollicités" value={stats.solicited} />
                <StatCard title="Inclus" value={stats.accepted} tone="success" />
            </div>

            <Card className="mb-5 p-4">
                <div className="max-w-xs">
                    <Select
                        value={filters.site}
                        onValueChange={(v) => router.get('/cardiologist/screening', { site: v }, { preserveState: true, replace: true })}
                    >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous les sites</SelectItem>
                            <SelectItem value="HGY">HGY</SelectItem>
                            <SelectItem value="HCY">HCY</SelectItem>
                            <SelectItem value="CHUY">CHUY</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </Card>

            <ResponsiveDataTable
                columns={columns}
                data={logs.data}
                emptyIcon={<ClipboardList className="h-6 w-6" />}
                emptyTitle="Aucune entrée de screening"
                emptyDescription="Enregistrez les patients évalués pour calculer le taux de recrutement."
                renderMobileCard={(row) => (
                    <Card className="p-4">
                        <div className="flex items-center justify-between">
                            <span className="font-semibold">{row.screening_number}</span>
                            <Badge variant="secondary">{row.site}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-[#64748B]">{row.screened_at}</p>
                    </Card>
                )}
            />

            <Pagination links={logs.links} from={logs.from} to={logs.to} total={logs.total} />

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Enregistrer un screening</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label>Site</Label>
                                <Select value={form.data.site} onValueChange={(v) => form.setData('site', v)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="HGY">HGY</SelectItem>
                                        <SelectItem value="HCY">HCY</SelectItem>
                                        <SelectItem value="CHUY">CHUY</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>N° Screening</Label>
                                <Input
                                    required
                                    placeholder="SCR-HGY-003"
                                    value={form.data.screening_number}
                                    onChange={(e) => form.setData('screening_number', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Date</Label>
                            <Input
                                type="date"
                                required
                                value={form.data.screened_at}
                                onChange={(e) => form.setData('screened_at', e.target.value)}
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                            <label className="flex items-center justify-between rounded-xl border p-2.5 text-xs">
                                <span>Éligible</span>
                                <Switch checked={form.data.is_eligible} onCheckedChange={(v) => form.setData('is_eligible', v)} />
                            </label>
                            <label className="flex items-center justify-between rounded-xl border p-2.5 text-xs">
                                <span>Sollicité</span>
                                <Switch checked={form.data.is_solicited} onCheckedChange={(v) => form.setData('is_solicited', v)} />
                            </label>
                            <label className="flex items-center justify-between rounded-xl border p-2.5 text-xs">
                                <span>Accepte</span>
                                <Switch checked={form.data.is_accepted} onCheckedChange={(v) => form.setData('is_accepted', v)} />
                            </label>
                        </div>

                        {form.data.is_accepted ? (
                            <div className="space-y-1.5">
                                <Label>Code participant inclus (optionnel)</Label>
                                <Select
                                    value={form.data.patient_profile_id}
                                    onValueChange={(v) => form.setData('patient_profile_id', v)}
                                >
                                    <SelectTrigger><SelectValue placeholder="Associer un dossier" /></SelectTrigger>
                                    <SelectContent>
                                        {patients.map((p) => (
                                            <SelectItem key={p.id} value={String(p.id)}>
                                                {p.participant_code ?? `Patient #${p.id}`}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        ) : (
                            <div className="space-y-1.5">
                                <Label>Motif de non-inclusion</Label>
                                <Select
                                    value={form.data.non_inclusion_reason}
                                    onValueChange={(v) => form.setData('non_inclusion_reason', v)}
                                >
                                    <SelectTrigger><SelectValue placeholder="Choisir le motif (1–8)" /></SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(REASONS).map(([k, label]) => (
                                            <SelectItem key={k} value={k}>{k} — {label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
                            <Button type="submit" disabled={form.processing}>Enregistrer</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </CardiologistLayout>
    );
}
