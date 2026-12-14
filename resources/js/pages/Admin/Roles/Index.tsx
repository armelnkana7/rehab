import { Head, useForm } from '@inertiajs/react';
import { Lock, Save, Shield } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { AdminLayout } from '@/layouts/AdminLayout';

interface RoleItem {
    id: number;
    name: string;
    label: string;
    users_count: number;
    is_locked: boolean;
    permissions: string[];
}

interface PermissionItem {
    id: number;
    name: string;
    group: string;
}

interface RolesIndexProps {
    roles: RoleItem[];
    permissions: PermissionItem[];
}

export default function RolesIndex({ roles, permissions }: RolesIndexProps) {
    const [selectedRoleId, setSelectedRoleId] = useState<number>(roles[1]?.id ?? roles[0]?.id ?? 0);
    const activeRole = roles.find((r) => r.id === selectedRoleId) ?? roles[0];

    const form = useForm<{ permissions: string[] }>({
        permissions: activeRole?.permissions ?? [],
    });

    const handleSelectRole = (role: RoleItem) => {
        setSelectedRoleId(role.id);
        form.setData('permissions', role.permissions);
    };

    const togglePermission = (permissionName: string, checked: boolean) => {
        if (!activeRole || activeRole.is_locked) {
            return;
        }

        const next = checked
            ? Array.from(new Set([...form.data.permissions, permissionName]))
            : form.data.permissions.filter((p) => p !== permissionName);

        form.setData('permissions', next);
    };

    const grouped = permissions.reduce<Record<string, PermissionItem[]>>((acc, perm) => {
        acc[perm.group] = acc[perm.group] ?? [];
        acc[perm.group].push(perm);
        return acc;
    }, {});

    return (
        <AdminLayout>
            <Head title="Rôles & Permissions" />

            <PageHeader
                title="Rôles & Permissions"
                description="Contrôlez finement les autorisations serveur de chaque rôle (Spatie Permission)."
                breadcrumbs={[{ label: 'Administration', href: '/admin/dashboard' }, { label: 'Rôles & Permissions' }]}
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Rôles système</CardTitle>
                        <CardDescription>Sélectionnez un rôle pour éditer sa matrice.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {roles.map((role) => (
                            <button
                                key={role.id}
                                type="button"
                                onClick={() => handleSelectRole(role)}
                                className={`flex w-full cursor-pointer items-center justify-between rounded-xl border p-3.5 text-left transition ${
                                    role.id === activeRole?.id
                                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#123D73]'
                                        : 'border-slate-200 bg-white hover:bg-slate-50'
                                }`}
                            >
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <Shield className="h-4 w-4 text-[#2563EB]" />
                                        <span className="font-semibold text-sm">{role.label}</span>
                                    </div>
                                    <p className="mt-0.5 text-xs text-[#64748B]">
                                        {role.users_count} utilisateur(s) • {role.permissions.length} permissions
                                    </p>
                                </div>
                                {role.is_locked && <Lock className="h-4 w-4 text-[#64748B]" />}
                            </button>
                        ))}
                    </CardContent>
                </Card>

                {activeRole && (
                    <Card className="lg:col-span-2">
                        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="flex items-center gap-2">
                                    <CardTitle>{activeRole.label}</CardTitle>
                                    {activeRole.is_locked && <Badge variant="secondary">Accès complet protégé</Badge>}
                                </div>
                                <CardDescription className="mt-1">
                                    Permissions appliquées côté serveur via les Policies et Gates.
                                </CardDescription>
                            </div>
                            {!activeRole.is_locked && (
                                <Button
                                    type="button"
                                    disabled={form.processing}
                                    onClick={() => form.put(`/admin/roles/${activeRole.id}`)}
                                >
                                    <Save className="h-4 w-4" />
                                    Enregistrer
                                </Button>
                            )}
                        </CardHeader>
                        <CardContent className="space-y-5">
                            {Object.entries(grouped).map(([groupName, groupPermissions]) => (
                                <div key={groupName} className="rounded-xl border border-slate-200/80 p-4">
                                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                                        {groupName.replace('_', ' ')}
                                    </p>
                                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                        {groupPermissions.map((perm) => {
                                            const checked = form.data.permissions.includes(perm.name);
                                            return (
                                                <label
                                                    key={perm.id}
                                                    className="flex cursor-pointer items-center gap-2.5 text-sm text-[#172554]"
                                                >
                                                    <Checkbox
                                                        checked={checked}
                                                        disabled={activeRole.is_locked}
                                                        onCheckedChange={(val) =>
                                                            togglePermission(perm.name, val === true)
                                                        }
                                                    />
                                                    <span className="truncate">{perm.name}</span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}
            </div>
        </AdminLayout>
    );
}
