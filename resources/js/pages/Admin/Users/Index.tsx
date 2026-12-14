import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { PaginatedResponse } from '@/types';

interface AdminUserRow {
    id: number;
    name: string;
    first_name: string | null;
    last_name: string | null;
    email: string;
    phone: string | null;
    is_active: boolean;
    role: string;
    role_label: string;
    last_login_at: string | null;
    created_at: string | null;
}

interface UsersIndexProps {
    users: PaginatedResponse<AdminUserRow>;
    filters: { search: string; role: string; status: string };
    roles: Array<{ value: string; label: string }>;
    establishments: Array<{ id: number; name: string }>;
}

export default function UsersIndex({ users, filters, roles, establishments }: UsersIndexProps) {
    const [search, setSearch] = useState(filters.search);
    const [roleFilter, setRoleFilter] = useState(filters.role);
    const [statusFilter, setStatusFilter] = useState(filters.status);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<AdminUserRow | null>(null);
    const [deletingUser, setDeletingUser] = useState<AdminUserRow | null>(null);

    const form = useForm({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        password: '',
        role: 'patient',
        establishment_id: '',
        is_active: true,
    });

    const applyFilters = (next?: { search?: string; role?: string; status?: string }) => {
        router.get(
            '/admin/users',
            {
                search: next?.search ?? search,
                role: next?.role ?? roleFilter,
                status: next?.status ?? statusFilter,
            },
            { preserveState: true, replace: true },
        );
    };

    const openCreateModal = () => {
        setEditingUser(null);
        form.reset();
        form.setData({
            first_name: '',
            last_name: '',
            email: '',
            phone: '',
            password: '',
            role: 'patient',
            establishment_id: establishments[0] ? String(establishments[0].id) : '',
            is_active: true,
        });
        setModalOpen(true);
    };

    const openEditModal = (user: AdminUserRow) => {
        setEditingUser(user);
        form.setData({
            first_name: user.first_name ?? user.name.split(' ')[0] ?? '',
            last_name: user.last_name ?? user.name.split(' ').slice(1).join(' ') ?? '',
            email: user.email,
            phone: user.phone ?? '',
            password: '',
            role: user.role || 'patient',
            establishment_id: '',
            is_active: user.is_active,
        });
        setModalOpen(true);
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (editingUser) {
            form.put(`/admin/users/${editingUser.id}`, {
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post('/admin/users', {
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const columns: ResponsiveColumnDef<AdminUserRow>[] = [
        {
            accessorKey: 'name',
            header: 'Utilisateur',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium text-[#172554]">{row.original.name}</p>
                    <p className="text-xs text-[#64748B]">{row.original.email}</p>
                </div>
            ),
        },
        {
            accessorKey: 'role_label',
            header: 'Rôle',
            cell: ({ row }) => <Badge variant="secondary">{row.original.role_label}</Badge>,
        },
        {
            accessorKey: 'is_active',
            header: 'Statut',
            cell: ({ row }) => (
                <Badge variant={row.original.is_active ? 'success' : 'muted'}>
                    {row.original.is_active ? 'Actif' : 'Désactivé'}
                </Badge>
            ),
        },
        {
            accessorKey: 'last_login_at',
            header: 'Dernière connexion',
            cell: ({ row }) => <span className="text-xs text-[#64748B]">{row.original.last_login_at ?? 'Jamais'}</span>,
        },
        {
            id: 'actions',
            header: 'Actions',
            enableSorting: false,
            cell: ({ row }) => (
                <div className="flex items-center gap-1.5">
                    <Button type="button" variant="ghost" size="icon-sm" onClick={() => openEditModal(row.original)}>
                        <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
                        onClick={() => setDeletingUser(row.original)}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <AdminLayout>
            <Head title="Gestion des utilisateurs" />

            <PageHeader
                title="Utilisateurs"
                description="Créez, modifiez et contrôlez les accès de l’ensemble des comptes."
                breadcrumbs={[{ label: 'Administration', href: '/admin/dashboard' }, { label: 'Utilisateurs' }]}
                actions={
                    <Button type="button" onClick={openCreateModal}>
                        <Plus className="h-4 w-4" />
                        Nouvel utilisateur
                    </Button>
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
                            placeholder="Rechercher par nom, e-mail, téléphone..."
                            className="pl-10"
                        />
                    </div>
                    <Select
                        value={roleFilter}
                        onValueChange={(value) => {
                            setRoleFilter(value);
                            applyFilters({ role: value });
                        }}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Tous les rôles" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous les rôles</SelectItem>
                            {roles.map((role) => (
                                <SelectItem key={role.value} value={role.value}>
                                    {role.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select
                        value={statusFilter}
                        onValueChange={(value) => {
                            setStatusFilter(value);
                            applyFilters({ status: value });
                        }}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Tous les statuts" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous les statuts</SelectItem>
                            <SelectItem value="active">Actifs</SelectItem>
                            <SelectItem value="inactive">Désactivés</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </Card>

            <ResponsiveDataTable
                columns={columns}
                data={users.data}
                emptyIcon={<Users className="h-6 w-6" />}
                emptyTitle="Aucun utilisateur trouvé"
                emptyDescription="Essayez de modifier vos filtres de recherche ou créez un nouveau compte."
                renderMobileCard={(user) => (
                    <Card className="p-4">
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                                <p className="truncate font-semibold text-[#172554]">{user.name}</p>
                                <p className="truncate text-xs text-[#64748B]">{user.email}</p>
                            </div>
                            <Badge variant={user.is_active ? 'success' : 'muted'}>
                                {user.is_active ? 'Actif' : 'Désactivé'}
                            </Badge>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                            <Badge variant="secondary">{user.role_label}</Badge>
                            <div className="flex items-center gap-1">
                                <Button type="button" variant="outline" size="sm" onClick={() => openEditModal(user)}>
                                    Modifier
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    className="text-[#DC2626]"
                                    onClick={() => setDeletingUser(user)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </Card>
                )}
            />

            <Pagination links={users.links} from={users.from} to={users.to} total={users.total} />

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingUser ? 'Modifier l’utilisateur' : 'Nouvel utilisateur'}</DialogTitle>
                        <DialogDescription>
                            Renseignez les informations du compte et son rôle d’accès.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="u-first-name">Prénom</Label>
                                <Input
                                    id="u-first-name"
                                    required
                                    value={form.data.first_name}
                                    onChange={(e) => form.setData('first_name', e.target.value)}
                                />
                                {form.errors.first_name && (
                                    <p className="text-xs text-[#DC2626]">{form.errors.first_name}</p>
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="u-last-name">Nom</Label>
                                <Input
                                    id="u-last-name"
                                    required
                                    value={form.data.last_name}
                                    onChange={(e) => form.setData('last_name', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="u-email">Adresse e-mail</Label>
                            <Input
                                id="u-email"
                                type="email"
                                required
                                value={form.data.email}
                                onChange={(e) => form.setData('email', e.target.value)}
                            />
                            {form.errors.email && <p className="text-xs text-[#DC2626]">{form.errors.email}</p>}
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="u-phone">Téléphone</Label>
                                <Input
                                    id="u-phone"
                                    value={form.data.phone}
                                    onChange={(e) => form.setData('phone', e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Rôle</Label>
                                <Select value={form.data.role} onValueChange={(val) => form.setData('role', val)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {roles.map((role) => (
                                            <SelectItem key={role.value} value={role.value}>
                                                {role.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {!editingUser && (
                            <>
                                <div className="space-y-1.5">
                                    <Label htmlFor="u-password">Mot de passe initial</Label>
                                    <Input
                                        id="u-password"
                                        type="password"
                                        required
                                        value={form.data.password}
                                        onChange={(e) => form.setData('password', e.target.value)}
                                    />
                                    {form.errors.password && (
                                        <p className="text-xs text-[#DC2626]">{form.errors.password}</p>
                                    )}
                                </div>

                                {establishments.length > 0 && (
                                    <div className="space-y-1.5">
                                        <Label>Établissement (optionnel)</Label>
                                        <Select
                                            value={form.data.establishment_id}
                                            onValueChange={(val) => form.setData('establishment_id', val)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Sélectionner un établissement" />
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
                                )}
                            </>
                        )}

                        <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
                            <div>
                                <p className="text-sm font-medium text-[#172554]">Compte actif</p>
                                <p className="text-xs text-[#64748B]">Autoriser la connexion de cet utilisateur</p>
                            </div>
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
                                {form.processing ? 'Enregistrement...' : 'Enregistrer'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={deletingUser !== null}
                onOpenChange={(open) => !open && setDeletingUser(null)}
                title="Archiver cet utilisateur ?"
                description={`Le compte de ${deletingUser?.name ?? ''} sera désactivé et archivé.`}
                confirmLabel="Archiver"
                onConfirm={() => {
                    if (deletingUser) {
                        router.delete(`/admin/users/${deletingUser.id}`, {
                            onFinish: () => setDeletingUser(null),
                        });
                    }
                }}
            />
        </AdminLayout>
    );
}
