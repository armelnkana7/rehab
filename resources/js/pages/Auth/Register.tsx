import { Head, Link, useForm } from '@inertiajs/react';
import { ShieldAlert } from 'lucide-react';
import type { FormEvent } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthLayout } from '@/layouts/AuthLayout';

interface RegisterProps {
    registrationAllowed: boolean;
}

export default function Register({ registrationAllowed }: RegisterProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        post('/register', {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <AuthLayout
            title="Inscription contrôlée"
            subtitle="L’accès à Cardio Rehab s’effectue dans le cadre d’un suivi médical encadré."
        >
            <Head title="Inscription" />

            {!registrationAllowed ? (
                <div className="space-y-5">
                    <Alert variant="info">
                        <ShieldAlert className="h-4 w-4" />
                        <div>
                            <AlertTitle>Inscription sur invitation médicale</AlertTitle>
                            <AlertDescription>
                                Pour garantir la sécurité de votre dossier médical, votre compte est créé directement
                                par votre cardiologue ou votre établissement de santé.
                            </AlertDescription>
                        </div>
                    </Alert>

                    <Button asChild size="lg" className="w-full">
                        <Link href="/login">Retour à la connexion</Link>
                    </Button>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="first_name">Prénom</Label>
                            <Input
                                id="first_name"
                                required
                                value={data.first_name}
                                onChange={(e) => setData('first_name', e.target.value)}
                            />
                            {errors.first_name && <p className="text-xs text-[#DC2626]">{errors.first_name}</p>}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="last_name">Nom</Label>
                            <Input
                                id="last_name"
                                required
                                value={data.last_name}
                                onChange={(e) => setData('last_name', e.target.value)}
                            />
                            {errors.last_name && <p className="text-xs text-[#DC2626]">{errors.last_name}</p>}
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="email">Adresse e-mail</Label>
                        <Input
                            id="email"
                            type="email"
                            required
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                        />
                        {errors.email && <p className="text-xs text-[#DC2626]">{errors.email}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="phone">Téléphone (optionnel)</Label>
                        <Input
                            id="phone"
                            type="tel"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                        />
                        {errors.phone && <p className="text-xs text-[#DC2626]">{errors.phone}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="password">Mot de passe</Label>
                        <Input
                            id="password"
                            type="password"
                            required
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                        />
                        {errors.password && <p className="text-xs text-[#DC2626]">{errors.password}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="password_confirmation">Confirmer le mot de passe</Label>
                        <Input
                            id="password_confirmation"
                            type="password"
                            required
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                        />
                    </div>

                    <Button type="submit" size="lg" className="w-full" disabled={processing}>
                        {processing ? 'Création du compte...' : 'Créer mon compte'}
                    </Button>

                    <p className="pt-2 text-center text-sm text-[#64748B]">
                        Déjà inscrit ?{' '}
                        <Link href="/login" className="font-medium text-[#2563EB] hover:underline">
                            Se connecter
                        </Link>
                    </p>
                </form>
            )}
        </AuthLayout>
    );
}
