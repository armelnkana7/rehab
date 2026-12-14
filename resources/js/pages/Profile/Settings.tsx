import { Head, router, useForm } from '@inertiajs/react';
import { KeyRound, Laptop, ShieldCheck, Trash2, User } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AdminLayout } from '@/layouts/AdminLayout';
import { CardiologistLayout } from '@/layouts/CardiologistLayout';
import { PatientLayout } from '@/layouts/PatientLayout';

interface SessionItem {
    id: string;
    ip_address: string | null;
    user_agent: string | null;
    is_current_device: boolean;
    last_active: string;
}

interface ProfileSettingsProps {
    profile: {
        first_name: string | null;
        last_name: string | null;
        name: string;
        username: string | null;
        email: string | null;
        phone: string | null;
        email_verified_at: string | null;
        role: string | null;
        role_label: string | null;
        two_factor_enabled: boolean;
        two_factor_confirmed: boolean;
    };
    sessions: SessionItem[];
}

function RoleLayout({ role, children }: { role: string | null; children: ReactNode }) {
    if (role === 'cardiologist') {
        return <CardiologistLayout>{children}</CardiologistLayout>;
    }

    if (role === 'admin' || role === 'super_admin') {
        return <AdminLayout>{children}</AdminLayout>;
    }

    return <PatientLayout>{children}</PatientLayout>;
}

export default function Settings({ profile, sessions }: ProfileSettingsProps) {
    const profileForm = useForm({
        first_name: profile.first_name ?? '',
        last_name: profile.last_name ?? '',
        username: profile.username ?? '',
        email: profile.email ?? '',
        phone: profile.phone ?? '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const handleProfileSubmit = (event: FormEvent) => {
        event.preventDefault();
        profileForm.put('/profile', { preserveScroll: true });
    };

    const handlePasswordSubmit = (event: FormEvent) => {
        event.preventDefault();
        passwordForm.put('/profile/password', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    return (
        <RoleLayout role={profile.role}>
            <Head title="Mon profil & sécurité" />

            <PageHeader
                title="Mon profil & sécurité"
                description="Gérez vos informations personnelles, votre mot de passe et vos sessions actives."
                breadcrumbs={[{ label: 'Mon compte' }]}
                actions={profile.role_label ? <Badge variant="secondary">{profile.role_label}</Badge> : undefined}
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2.5">
                            <User className="h-5 w-5 text-[#2563EB]" />
                            <CardTitle>Informations personnelles</CardTitle>
                        </div>
                        <CardDescription>Mettez à jour vos coordonnées de contact.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleProfileSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="first_name">Prénom</Label>
                                    <Input
                                        id="first_name"
                                        required
                                        value={profileForm.data.first_name}
                                        onChange={(e) => profileForm.setData('first_name', e.target.value)}
                                    />
                                    {profileForm.errors.first_name && (
                                        <p className="text-xs text-[#DC2626]">{profileForm.errors.first_name}</p>
                                    )}
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="last_name">Nom</Label>
                                    <Input
                                        id="last_name"
                                        required
                                        value={profileForm.data.last_name}
                                        onChange={(e) => profileForm.setData('last_name', e.target.value)}
                                    />
                                    {profileForm.errors.last_name && (
                                        <p className="text-xs text-[#DC2626]">{profileForm.errors.last_name}</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="username">Nom d’utilisateur (connexion simplifiée)</Label>
                                <Input
                                    id="username"
                                    value={profileForm.data.username}
                                    onChange={(e) => profileForm.setData('username', e.target.value)}
                                    placeholder="ex : j.dupont"
                                />
                                {profileForm.errors.username && (
                                    <p className="text-xs text-[#DC2626]">{profileForm.errors.username}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="email">Adresse e-mail</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={profileForm.data.email}
                                    onChange={(e) => profileForm.setData('email', e.target.value)}
                                />
                                {profileForm.errors.email && (
                                    <p className="text-xs text-[#DC2626]">{profileForm.errors.email}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="phone">Téléphone</Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    value={profileForm.data.phone}
                                    onChange={(e) => profileForm.setData('phone', e.target.value)}
                                />
                                {profileForm.errors.phone && (
                                    <p className="text-xs text-[#DC2626]">{profileForm.errors.phone}</p>
                                )}
                            </div>

                            <Button type="submit" disabled={profileForm.processing}>
                                {profileForm.processing ? 'Enregistrement...' : 'Enregistrer les modifications'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2.5">
                            <KeyRound className="h-5 w-5 text-[#2563EB]" />
                            <CardTitle>Mot de passe</CardTitle>
                        </div>
                        <CardDescription>Utilisez un mot de passe unique et sécurisé.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handlePasswordSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="current_password">Mot de passe actuel</Label>
                                <Input
                                    id="current_password"
                                    type="password"
                                    required
                                    value={passwordForm.data.current_password}
                                    onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                />
                                {passwordForm.errors.current_password && (
                                    <p className="text-xs text-[#DC2626]">{passwordForm.errors.current_password}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="password">Nouveau mot de passe</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    value={passwordForm.data.password}
                                    onChange={(e) => passwordForm.setData('password', e.target.value)}
                                />
                                {passwordForm.errors.password && (
                                    <p className="text-xs text-[#DC2626]">{passwordForm.errors.password}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="password_confirmation">Confirmer le nouveau mot de passe</Label>
                                <Input
                                    id="password_confirmation"
                                    type="password"
                                    required
                                    value={passwordForm.data.password_confirmation}
                                    onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                />
                            </div>

                            <Button type="submit" disabled={passwordForm.processing}>
                                {passwordForm.processing ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>

            <Card className="mt-6">
                <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                            <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
                            <CardTitle>Double authentification (2FA)</CardTitle>
                        </div>
                        <Badge variant={profile.two_factor_confirmed ? 'success' : 'secondary'}>
                            {profile.two_factor_confirmed ? 'Activée' : 'Non activée'}
                        </Badge>
                    </div>
                    <CardDescription>
                        Renforcez la sécurité de votre compte médical avec une application d’authentification (TOTP).
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-3">
                    {!profile.two_factor_enabled ? (
                        <Button
                            type="button"
                            onClick={() => router.post('/user/two-factor-authentication', {}, { preserveScroll: true })}
                        >
                            Activer la double authentification
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            variant="outline"
                            className="text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
                            onClick={() => router.delete('/user/two-factor-authentication', { preserveScroll: true })}
                        >
                            Désactiver la double authentification
                        </Button>
                    )}
                </CardContent>
            </Card>

            <Card className="mt-6">
                <CardHeader>
                    <div className="flex items-center gap-2.5">
                        <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
                        <CardTitle>Sessions actives</CardTitle>
                    </div>
                    <CardDescription>
                        Appareils actuellement connectés à votre compte Cardio Rehab.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {sessions.length === 0 ? (
                        <p className="text-sm text-[#64748B]">Aucune autre session enregistrée.</p>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {sessions.map((session) => (
                                <div
                                    key={session.id}
                                    className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                                            <Laptop className="h-4 w-4" />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="text-sm font-medium text-[#172554]">
                                                    {session.ip_address ?? 'Appareil local'}
                                                </p>
                                                {session.is_current_device && (
                                                    <Badge variant="success">Cet appareil</Badge>
                                                )}
                                            </div>
                                            <p className="mt-0.5 truncate text-xs text-[#64748B]">
                                                Dernière activité : {session.last_active}
                                            </p>
                                        </div>
                                    </div>

                                    {!session.is_current_device && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
                                            onClick={() => router.delete(`/profile/sessions/${session.id}`)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                            Déconnecter
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </RoleLayout>
    );
}
