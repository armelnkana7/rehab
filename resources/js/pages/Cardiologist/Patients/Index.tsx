import { Head, Link, router, useForm } from '@inertiajs/react';
import { AlertTriangle, Download, Eye, Plus, Search, Users } from 'lucide-react';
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
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CardiologistLayout } from '@/layouts/CardiologistLayout';
import type { PaginatedResponse } from '@/types';

interface PatientRow {
    id: number;
    name: string;
    email: string;
    phone: string;
    age: number | null;
    status: string;
    status_label: string;
    heart_failure_type: string | null;
    lvef_percentage: string | null;
    nyha_class: string | null;
    open_alerts_count: number;
    adherence: number;
    enrollment_date: string | null;
}

interface PatientsIndexProps {
    patients: PaginatedResponse<PatientRow>;
    filters: { search: string; status: string; nyha: string };
    options: {
        statuses: Array<{ value: string; label: string }>;
        nyhaClasses: Array<{ value: string; label: string }>;
        heartFailureTypes: Array<{ value: string; label: string }>;
        genders: Array<{ value: string; label: string }>;
    };
}

export default function CardiologistPatientsIndex({ patients, filters, options }: PatientsIndexProps) {
    const [search, setSearch] = useState(filters.search);
    const [statusFilter, setStatusFilter] = useState(filters.status);
    const [nyhaFilter, setNyhaFilter] = useState(filters.nyha);
    const [createOpen, setCreateOpen] = useState(false);

    const form = useForm({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        password: '',
        date_of_birth: '',
        gender: '',
        height_cm: '',
        baseline_weight_kg: '',
        heart_failure_type: 'HFrEF',
        lvef_percentage: '',
        nyha_class: 'II',
    });

    const applyFilters = (next?: { search?: string; status?: string; nyha?: string }) => {
        router.get(
            '/cardiologist/patients',
            {
                search: next?.search ?? search,
                status: next?.status ?? statusFilter,
                nyha: next?.nyha ?? nyhaFilter,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleCreate = (event: FormEvent) => {
        event.preventDefault();
        form.post('/cardiologist/patients', {
            onSuccess: () => {
                setCreateOpen(false);
                form.reset();
            },
        });
    };

    const columns: ResponsiveColumnDef<PatientRow>[] = [
        {
            accessorKey: 'name',
            header: 'Patient',
            cell: ({ row }) => (
                <div>
                    <Link
                        href={`/cardiologist/patients/${row.original.id}`}
                        className="font-semibold text-[#172554] hover:text-[#2563EB]"
                    >
                        {row.original.name}
                    </Link>
                    <p className="text-xs text-[#64748B]">
                        {row.original.age ? `${row.original.age} ans • ` : ''}
                        {row.original.email}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'heart_failure_type',
            header: 'Profil IC',
            cell: ({ row }) => (
                <div className="flex flex-wrap items-center gap-1.5">
                    {row.original.heart_failure_type && (
                        <Badge variant="secondary">{row.original.heart_failure_type}</Badge>
                    )}
                    {row.original.nyha_class && <Badge variant="outline">NYHA {row.original.nyha_class}</Badge>}
                    {row.original.lvef_percentage && (
                        <span className="text-xs text-[#64748B]">FEVG {row.original.lvef_percentage}%</span>
                    )}
                </div>
            ),
        },
        {
            accessorKey: 'adherence',
            header: 'Observance',
            cell: ({ row }) => (
                <div className="w-28 space-y-1">
                    <span className="text-xs font-semibold text-[#172554]">{row.original.adherence}%</span>
                    <Progress value={row.original.adherence} />
                </div>
            ),
        },
        {
            accessorKey: 'open_alerts_count',
            header: 'Alertes',
            cell: ({ row }) =>
                row.original.open_alerts_count > 0 ? (
                    <Badge variant="danger">
                        <AlertTriangle className="h-3 w-3" />
                        {row.original.open_alerts_count}
                    </Badge>
                ) : (
                    <Badge variant="success">Aucune</Badge>
                ),
        },
        {
            id: 'actions',
            header: 'Dossier',
            enableSorting: false,
            cell: ({ row }) => (
                <Button asChild variant="outline" size="sm">
                    <Link href={`/cardiologist/patients/${row.original.id}`}>
                        <Eye className="h-4 w-4" />
                        Ouvrir
                    </Link>
                </Button>
            ),
        },
    ];

    return (
        <CardiologistLayout>
            <Head title="Mes patients" />

            <PageHeader
                title="Mes patients"
                description="Consultez les dossiers médicaux, l’observance et les constantes de vos patients attribués."
                breadcrumbs={[{ label: 'Cardiologue', href: '/cardiologist/dashboard' }, { label: 'Mes patients' }]}
                actions={
                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline">
                            <a href="/cardiologist/patients/export-spss">
                                <Download className="h-4 w-4" />
                                Export SPSS (CSV)
                            </a>
                        </Button>
                        <Button type="button" onClick={() => setCreateOpen(true)}>
                            <Plus className="h-4 w-4" />
                            Nouveau patient
                        </Button>
                    </div>
                }
            />

            <Card className="mb-5 p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <div className="relative sm:col-span-2">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                            placeholder="Rechercher un patient par nom ou e-mail..."
                            className="pl-10"
                        />
                    </div>
                    <Select
                        value={statusFilter}
                        onValueChange={(v) => {
                            setStatusFilter(v);
                            applyFilters({ status: v });
                        }}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Statut" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous les statuts</SelectItem>
                            {options.statuses.map((s) => (
                                <SelectItem key={s.value} value={s.value}>
                                    {s.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select
                        value={nyhaFilter}
                        onValueChange={(v) => {
                            setNyhaFilter(v);
                            applyFilters({ nyha: v });
                        }}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Classe NYHA" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Toutes classes NYHA</SelectItem>
                            {options.nyhaClasses.map((n) => (
                                <SelectItem key={n.value} value={n.value}>
                                    Classe {n.value}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </Card>

            <ResponsiveDataTable
                columns={columns}
                data={patients.data}
                emptyIcon={<Users className="h-6 w-6" />}
                emptyTitle="Aucun patient attribué"
                emptyDescription="Créez un premier dossier patient pour initier un programme de réadaptation."
                renderMobileCard={(row) => (
                    <Card className="p-4">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="font-semibold text-[#172554]">{row.name}</p>
                                <p className="text-xs text-[#64748B]">
                                    {row.heart_failure_type ?? 'IC'} {row.nyha_class ? `• NYHA ${row.nyha_class}` : ''}
                                </p>
                            </div>
                            {row.open_alerts_count > 0 ? (
                                <Badge variant="danger">{row.open_alerts_count} alerte(s)</Badge>
                            ) : (
                                <Badge variant="success">Stable</Badge>
                            )}
                        </div>
                        <div className="mt-3 space-y-1.5">
                            <div className="flex justify-between text-xs">
                                <span className="text-[#64748B]">Observance</span>
                                <span className="font-semibold text-[#172554]">{row.adherence}%</span>
                            </div>
                            <Progress value={row.adherence} />
                        </div>
                        <div className="mt-3 flex justify-end border-t border-slate-100 pt-3">
                            <Button asChild size="sm">
                                <Link href={`/cardiologist/patients/${row.id}`}>Ouvrir le dossier</Link>
                            </Button>
                        </div>
                    </Card>
                )}
            />

            <Pagination links={patients.links} from={patients.from} to={patients.to} total={patients.total} />

            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>Créer un dossier patient</DialogTitle>
                        <DialogDescription>
                            Le patient sera automatiquement rattaché à votre file active et à votre établissement.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="p-first">Prénom</Label>
                                <Input
                                    id="p-first"
                                    required
                                    value={form.data.first_name}
                                    onChange={(e) => form.setData('first_name', e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="p-last">Nom</Label>
                                <Input
                                    id="p-last"
                                    required
                                    value={form.data.last_name}
                                    onChange={(e) => form.setData('last_name', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="p-email">Adresse e-mail</Label>
                                <Input
                                    id="p-email"
                                    type="email"
                                    required
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                />
                                {form.errors.email && <p className="text-xs text-[#DC2626]">{form.errors.email}</p>}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="p-phone">Téléphone</Label>
                                <Input
                                    id="p-phone"
                                    value={form.data.phone}
                                    onChange={(e) => form.setData('phone', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="p-pass">Mot de passe initial</Label>
                                <Input
                                    id="p-pass"
                                    type="password"
                                    required
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="p-dob">Date de naissance</Label>
                                <Input
                                    id="p-dob"
                                    type="date"
                                    value={form.data.date_of_birth}
                                    onChange={(e) => form.setData('date_of_birth', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <Label>Type d’IC</Label>
                                <Select
                                    value={form.data.heart_failure_type}
                                    onValueChange={(v) => form.setData('heart_failure_type', v)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {options.heartFailureTypes.map((t) => (
                                            <SelectItem key={t.value} value={t.value}>
                                                {t.value}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Classe NYHA</Label>
                                <Select
                                    value={form.data.nyha_class}
                                    onValueChange={(v) => form.setData('nyha_class', v)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {options.nyhaClasses.map((n) => (
                                            <SelectItem key={n.value} value={n.value}>
                                                Classe {n.value}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="p-lvef">FEVG (%)</Label>
                                <Input
                                    id="p-lvef"
                                    type="number"
                                    step="0.5"
                                    min={5}
                                    max={85}
                                    value={form.data.lvef_percentage}
                                    onChange={(e) => form.setData('lvef_percentage', e.target.value)}
                                    placeholder="38"
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                                Annuler
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing ? 'Création...' : 'Créer le patient'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </CardiologistLayout>
    );
}
