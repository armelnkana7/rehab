import { Head, router, useForm } from '@inertiajs/react';
import { Building2, Pencil, Plus, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { Pagination } from '@/components/shared/Pagination';
import { type ResponsiveColumnDef, ResponsiveDataTable } from '@/components/shared/ResponsiveDataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { PaginatedResponse } from '@/types';

interface EstablishmentRow {
    id: number;
    name: string;
    code: string;
    address: string | null;
    city: string | null;
    postal_code: string | null;
    phone: string | null;
    email: string | null;
    is_active: boolean;
    cardiologists_count: number;
    patients_count: number;
}

export default function EstablishmentsIndex({
    establishments,
}: {
    establishments: PaginatedResponse<EstablishmentRow>;
}) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<EstablishmentRow | null>(null);
    const [deleting, setDeleting] = useState<EstablishmentRow | null>(null);

    const form = useForm({
        name: '',
        code: '',
        address: '',
        city: '',
        postal_code: '',
        phone: '',
        email: '',
        is_active: true,
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        form.setData('is_active', true);
        setModalOpen(true);
    };

    const openEdit = (row: EstablishmentRow) => {
        setEditing(row);
        form.setData({
            name: row.name,
            code: row.code,
            address: row.address ?? '',
            city: row.city ?? '',
            postal_code: row.postal_code ?? '',
            phone: row.phone ?? '',
            email: row.email ?? '',
            is_active: row.is_active,
        });
        setModalOpen(true);
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (editing) {
            form.put(`/admin/establishments/${editing.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            form.post('/admin/establishments', { onSuccess: () => setModalOpen(false) });
        }
    };

    const columns: ResponsiveColumnDef<EstablishmentRow>[] = [
        {
            accessorKey: 'name',
            header: 'Établissement',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium text-[#172554]">{row.original.name}</p>
                    <p className="text-xs text-[#64748B]">
                        {row.original.code} • {row.original.city ?? '—'}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'cardiologists_count',
            header: 'Cardiologues',
        },
        {
            accessorKey: 'patients_count',
            header: 'Patients',
        },
        {
            accessorKey: 'is_active',
            header: 'Statut',
            cell: ({ row }) => (
                <Badge variant={row.original.is_active ? 'success' : 'muted'}>
                    {row.original.is_active ? 'Actif' : 'Inactif'}
                </Badge>
            ),
        },
        {
            id: 'actions',
            header: 'Actions',
            enableSorting: false,
            cell: ({ row }) => (
                <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="icon-sm" onClick={() => openEdit(row.original)}>
                        <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="text-[#DC2626]"
                        onClick={() => setDeleting(row.original)}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <AdminLayout>
            <Head title="Gestion des établissements" />

            <PageHeader
                title="Établissements"
                description="Centres hospitaliers, cliniques et services de réadaptation cardiaque."
                breadcrumbs={[{ label: 'Administration', href: '/admin/dashboard' }, { label: 'Établissements' }]}
                actions={
                    <Button type="button" onClick={openCreate}>
                        <Plus className="h-4 w-4" />
                        Nouvel établissement
                    </Button>
                }
            />

            <ResponsiveDataTable
                columns={columns}
                data={establishments.data}
                emptyIcon={<Building2 className="h-6 w-6" />}
                emptyTitle="Aucun établissement"
                emptyDescription="Ajoutez un établissement partenaire pour rattacher vos équipes."
                renderMobileCard={(row) => (
                    <Card className="p-4">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="font-semibold text-[#172554]">{row.name}</p>
                                <p className="text-xs text-[#64748B]">
                                    {row.code} • {row.city ?? '—'}
                                </p>
                            </div>
                            <Badge variant={row.is_active ? 'success' : 'muted'}>
                                {row.is_active ? 'Actif' : 'Inactif'}
                            </Badge>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                            <span className="text-xs text-[#64748B]">
                                {row.cardiologists_count} cardio. • {row.patients_count} patients
                            </span>
                            <Button type="button" variant="outline" size="sm" onClick={() => openEdit(row)}>
                                Modifier
                            </Button>
                        </div>
                    </Card>
                )}
            />

            <Pagination
                links={establishments.links}
                from={establishments.from}
                to={establishments.to}
                total={establishments.total}
            />

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Modifier l’établissement' : 'Nouvel établissement'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5 sm:col-span-2">
                                <Label htmlFor="e-name">Nom</Label>
                                <Input
                                    id="e-name"
                                    required
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="e-code">Code</Label>
                                <Input
                                    id="e-code"
                                    required
                                    value={form.data.code}
                                    onChange={(e) => form.setData('code', e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="e-addr">Adresse</Label>
                            <Input
                                id="e-addr"
                                value={form.data.address}
                                onChange={(e) => form.setData('address', e.target.value)}
                            />
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="e-city">Ville</Label>
                                <Input
                                    id="e-city"
                                    value={form.data.city}
                                    onChange={(e) => form.setData('city', e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="e-zip">Code postal</Label>
                                <Input
                                    id="e-zip"
                                    value={form.data.postal_code}
                                    onChange={(e) => form.setData('postal_code', e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="e-phone">Téléphone</Label>
                                <Input
                                    id="e-phone"
                                    value={form.data.phone}
                                    onChange={(e) => form.setData('phone', e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="e-email">E-mail</Label>
                                <Input
                                    id="e-email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
                            <span className="text-sm font-medium text-[#172554]">Établissement actif</span>
                            <Switch
                                checked={form.data.is_active}
                                onCheckedChange={(checked) => form.setData('is_active', checked)}
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                                Annuler
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                Enregistrer
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={deleting !== null}
                onOpenChange={(open) => !open && setDeleting(null)}
                title="Archiver cet établissement ?"
                description={`L’établissement ${deleting?.name ?? ''} sera archivé.`}
                confirmLabel="Archiver"
                onConfirm={() => {
                    if (deleting) {
                        router.delete(`/admin/establishments/${deleting.id}`, {
                            onFinish: () => setDeleting(null),
                        });
                    }
                }}
            />
        </AdminLayout>
    );
}
