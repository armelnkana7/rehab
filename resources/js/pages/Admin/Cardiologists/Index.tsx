import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Search, Stethoscope } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Pagination } from '@/components/shared/Pagination';
import { type ResponsiveColumnDef, ResponsiveDataTable } from '@/components/shared/ResponsiveDataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { PaginatedResponse } from '@/types';

interface CardiologistRow {
    id: number;
    name: string;
    email: string;
    phone: string;
    is_active: boolean;
    rpps_number: string | null;
    specialty: string;
    max_patients: number;
    patients_count: number;
    establishment_id: number | null;
    establishment_name: string;
}

interface CardiologistsIndexProps {
    cardiologists: PaginatedResponse<CardiologistRow>;
    filters: { search: string };
    establishments: Array<{ id: number; name: string }>;
}

export default function CardiologistsIndex({ cardiologists, filters, establishments }: CardiologistsIndexProps) {
    const [search, setSearch] = useState(filters.search);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<CardiologistRow | null>(null);

    const form = useForm({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        password: '',
        establishment_id: '',
        rpps_number: '',
        specialty: 'Cardiologie & Réadaptation cardiovasculaire',
        max_patients: 80,
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        form.setData({
            first_name: '',
            last_name: '',
            email: '',
            phone: '',
            password: '',
            establishment_id: establishments[0] ? String(establishments[0].id) : '',
            rpps_number: '',
            specialty: 'Cardiologie & Réadaptation cardiovasculaire',
            max_patients: 80,
        });
        setModalOpen(true);
    };

    const openEdit = (row: CardiologistRow) => {
        setEditing(row);
        form.setData({
            first_name: '',
            last_name: '',
            email: row.email,
            phone: row.phone,
            password: '',
            establishment_id: row.establishment_id ? String(row.establishment_id) : '',
            rpps_number: row.rpps_number ?? '',
            specialty: row.specialty,
            max_patients: row.max_patients,
        });
        setModalOpen(true);
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (editing) {
            form.put(`/admin/cardiologists/${editing.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            form.post('/admin/cardiologists', { onSuccess: () => setModalOpen(false) });
        }
    };

    const columns: ResponsiveColumnDef<CardiologistRow>[] = [
        {
            accessorKey: 'name',
            header: 'Cardiologue',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium text-[#172554]">{row.original.name}</p>
                    <p className="text-xs text-[#64748B]">{row.original.email}</p>
                </div>
            ),
        },
        {
            accessorKey: 'rpps_number',
            header: 'RPPS',
            cell: ({ row }) => <span className="text-xs font-mono text-[#64748B]">{row.original.rpps_number ?? '—'}</span>,
        },
        {
            accessorKey: 'establishment_name',
            header: 'Établissement',
        },
        {
            accessorKey: 'patients_count',
            header: 'Patients suivis',
            cell: ({ row }) => (
                <Badge variant="secondary">
                    {row.original.patients_count} / {row.original.max_patients}
                </Badge>
            ),
        },
        {
            id: 'actions',
            header: 'Actions',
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
            <Head title="Gestion des cardiologues" />

            <PageHeader
                title="Cardiologues"
                description="Gérez les praticiens référents, leur numéro RPPS et leur rattachement hospitalier."
                breadcrumbs={[{ label: 'Administration', href: '/admin/dashboard' }, { label: 'Cardiologues' }]}
                actions={
                    <Button type="button" onClick={openCreate}>
                        <Plus className="h-4 w-4" />
                        Ajouter un cardiologue
                    </Button>
                }
            />

            <Card className="mb-5 p-4">
                <div className="relative max-w-md">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) =>
                            e.key === 'Enter' &&
                            router.get('/admin/cardiologists', { search }, { preserveState: true, replace: true })
                        }
                        placeholder="Rechercher par nom, e-mail ou RPPS..."
                        className="pl-10"
                    />
                </div>
            </Card>

            <ResponsiveDataTable
                columns={columns}
                data={cardiologists.data}
                emptyIcon={<Stethoscope className="h-6 w-6" />}
                emptyTitle="Aucun cardiologue enregistré"
                emptyDescription="Ajoutez un premier cardiologue pour démarrer le suivi des patients."
                renderMobileCard={(row) => (
                    <Card className="p-4">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="font-semibold text-[#172554]">{row.name}</p>
                                <p className="text-xs text-[#64748B]">{row.establishment_name}</p>
                            </div>
                            <Badge variant="secondary">
                                {row.patients_count}/{row.max_patients} patients
                            </Badge>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                            <span className="text-xs text-[#64748B]">RPPS : {row.rpps_number ?? '—'}</span>
                            <Button type="button" variant="outline" size="sm" onClick={() => openEdit(row)}>
                                Modifier
                            </Button>
                        </div>
                    </Card>
                )}
            />

            <Pagination
                links={cardiologists.links}
                from={cardiologists.from}
                to={cardiologists.to}
                total={cardiologists.total}
            />

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editing ? `Modifier ${editing.name}` : 'Nouveau cardiologue'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {!editing && (
                            <>
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="c-first">Prénom</Label>
                                        <Input
                                            id="c-first"
                                            required
                                            value={form.data.first_name}
                                            onChange={(e) => form.setData('first_name', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="c-last">Nom</Label>
                                        <Input
                                            id="c-last"
                                            required
                                            value={form.data.last_name}
                                            onChange={(e) => form.setData('last_name', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="c-email">E-mail professionnel</Label>
                                    <Input
                                        id="c-email"
                                        type="email"
                                        required
                                        value={form.data.email}
                                        onChange={(e) => form.setData('email', e.target.value)}
                                    />
                                    {form.errors.email && <p className="text-xs text-[#DC2626]">{form.errors.email}</p>}
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="c-pass">Mot de passe initial</Label>
                                    <Input
                                        id="c-pass"
                                        type="password"
                                        required
                                        value={form.data.password}
                                        onChange={(e) => form.setData('password', e.target.value)}
                                    />
                                </div>
                            </>
                        )}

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

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="c-rpps">Numéro RPPS</Label>
                                <Input
                                    id="c-rpps"
                                    value={form.data.rpps_number}
                                    onChange={(e) => form.setData('rpps_number', e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="c-max">Capacité max patients</Label>
                                <Input
                                    id="c-max"
                                    type="number"
                                    min={1}
                                    max={500}
                                    value={form.data.max_patients}
                                    onChange={(e) => form.setData('max_patients', Number(e.target.value))}
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="c-spec">Spécialité</Label>
                            <Input
                                id="c-spec"
                                required
                                value={form.data.specialty}
                                onChange={(e) => form.setData('specialty', e.target.value)}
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
        </AdminLayout>
    );
}
