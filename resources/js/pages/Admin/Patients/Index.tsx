import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Search, UserCheck } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Pagination } from '@/components/shared/Pagination';
import { type ResponsiveColumnDef, ResponsiveDataTable } from '@/components/shared/ResponsiveDataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { PaginatedResponse } from '@/types';

interface AdminPatientRow {
    id: number;
    name: string;
    email: string;
    status: string;
    status_label: string;
    cardiologist_profile_id: number | null;
    cardiologist_name: string;
    establishment_id: number | null;
    establishment_name: string;
    nyha_class: string | null;
    heart_failure_type: string | null;
    enrollment_date: string | null;
}

interface AdminPatientsProps {
    patients: PaginatedResponse<AdminPatientRow>;
    filters: { search: string; status: string };
    cardiologists: Array<{ id: number; name: string }>;
    establishments: Array<{ id: number; name: string }>;
    statuses: Array<{ value: string; label: string }>;
}

export default function AdminPatientsIndex({
    patients,
    filters,
    cardiologists,
    establishments,
    statuses,
}: AdminPatientsProps) {
    const [search, setSearch] = useState(filters.search);
    const [statusFilter, setStatusFilter] = useState(filters.status);
    const [editing, setEditing] = useState<AdminPatientRow | null>(null);

    const form = useForm({
        cardiologist_profile_id: '',
        establishment_id: '',
        status: 'active',
    });

    const openEdit = (row: AdminPatientRow) => {
        setEditing(row);
        form.setData({
            cardiologist_profile_id: row.cardiologist_profile_id ? String(row.cardiologist_profile_id) : '',
            establishment_id: row.establishment_id ? String(row.establishment_id) : '',
            status: row.status,
        });
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (!editing) {
            return;
        }
        form.put(`/admin/patients/${editing.id}`, {
            onSuccess: () => setEditing(null),
        });
    };

    const columns: ResponsiveColumnDef<AdminPatientRow>[] = [
        {
            accessorKey: 'name',
            header: 'Patient',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium text-[#172554]">{row.original.name}</p>
                    <p className="text-xs text-[#64748B]">{row.original.email}</p>
                </div>
            ),
        },
        {
            accessorKey: 'cardiologist_name',
            header: 'Cardiologue référent',
        },
        {
            accessorKey: 'establishment_name',
            header: 'Établissement',
        },
        {
            accessorKey: 'nyha_class',
            header: 'Profil IC',
            cell: ({ row }) => (
                <span className="text-xs text-[#64748B]">
                    {row.original.heart_failure_type ?? '—'} {row.original.nyha_class ? `• NYHA ${row.original.nyha_class}` : ''}
                </span>
            ),
        },
        {
            accessorKey: 'status_label',
            header: 'Statut',
            cell: ({ row }) => (
                <Badge variant={row.original.status === 'active' ? 'success' : 'secondary'}>
                    {row.original.status_label}
                </Badge>
            ),
        },
        {
            id: 'actions',
            header: 'Affectation',
            enableSorting: false,
            cell: ({ row }) => (
                <Button type="button" variant="ghost" size="icon-sm" onClick={() => openEdit(row.original)}>
                    <Pencil className="h-4 w-4" />
                </Button>
            ),
        },
    ];

    return (
        <AdminLayout>
            <Head title="Supervision des patients" />

            <PageHeader
                title="Patients"
                description="Supervisez les affectations des patients aux cardiologues et établissements."
                breadcrumbs={[{ label: 'Administration', href: '/admin/dashboard' }, { label: 'Patients' }]}
            />

            <Card className="mb-5 p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="relative sm:col-span-2">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) =>
                                e.key === 'Enter' &&
                                router.get('/admin/patients', { search, status: statusFilter }, { preserveState: true, replace: true })
                            }
                            placeholder="Rechercher un patient..."
                            className="pl-10"
                        />
                    </div>
                    <Select
                        value={statusFilter}
                        onValueChange={(value) => {
                            setStatusFilter(value);
                            router.get('/admin/patients', { search, status: value }, { preserveState: true, replace: true });
                        }}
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
                </div>
            </Card>

            <ResponsiveDataTable
                columns={columns}
                data={patients.data}
                emptyIcon={<UserCheck className="h-6 w-6" />}
                emptyTitle="Aucun patient trouvé"
                emptyDescription="Aucun dossier patient ne correspond à votre recherche."
                renderMobileCard={(row) => (
                    <Card className="p-4">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="font-semibold text-[#172554]">{row.name}</p>
                                <p className="text-xs text-[#64748B]">Référent : {row.cardiologist_name}</p>
                            </div>
                            <Badge variant={row.status === 'active' ? 'success' : 'secondary'}>{row.status_label}</Badge>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                            <span className="text-xs text-[#64748B]">{row.establishment_name}</span>
                            <Button type="button" variant="outline" size="sm" onClick={() => openEdit(row)}>
                                Réattribuer
                            </Button>
                        </div>
                    </Card>
                )}
            />

            <Pagination links={patients.links} from={patients.from} to={patients.to} total={patients.total} />

            <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Affectation — {editing?.name}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Cardiologue référent</Label>
                            <Select
                                value={form.data.cardiologist_profile_id}
                                onValueChange={(v) => form.setData('cardiologist_profile_id', v)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Choisir un cardiologue" />
                                </SelectTrigger>
                                <SelectContent>
                                    {cardiologists.map((c) => (
                                        <SelectItem key={c.id} value={String(c.id)}>
                                            {c.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Établissement</Label>
                            <Select
                                value={form.data.establishment_id}
                                onValueChange={(v) => form.setData('establishment_id', v)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Choisir un établissement" />
                                </SelectTrigger>
                                <SelectContent>
                                    {establishments.map((est) => (
                                        <SelectItem key={est.id} value={String(est.id)}>
                                            {est.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Statut du dossier</Label>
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

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                                Annuler
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                Enregistrer
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
