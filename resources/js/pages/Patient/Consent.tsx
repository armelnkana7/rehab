import { Head, useForm } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { AuthLayout } from '@/layouts/AuthLayout';

export default function PatientConsent() {
    const form = useForm({
        accepted: false,
    });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/patient/consent');
    };

    return (
        <AuthLayout
            title="Consentement au télésuivi médical"
            subtitle="Avant de commencer, veuillez prendre connaissance de la protection de vos données de santé."
        >
            <Head title="Consentement médical" />

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-3 rounded-xl border border-[#60A5FA]/30 bg-[#EFF6FF]/60 p-4 text-sm leading-relaxed text-[#172554]">
                    <p className="flex items-center gap-2 font-semibold text-[#123D73]">
                        <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
                        Confidentialité &amp; Sécurité
                    </p>
                    <ul className="list-disc space-y-1.5 pl-5 text-xs text-[#64748B]">
                        <li>
                            Vos mesures quotidiennes, séances et messages sont chiffrés et accessibles uniquement à
                            votre cardiologue référent.
                        </li>
                        <li>
                            Cardio Rehab ne remplace pas les services d’urgence : en cas de douleur thoracique ou de
                            malaise aigu, appelez immédiatement le <strong>119 (SAMU Cameroun)</strong>.
                        </li>
                        <li>
                            Vous pouvez demander l’export ou la suppression de vos données à tout moment auprès de
                            votre établissement.
                        </li>
                    </ul>
                </div>

                <label className="flex cursor-pointer items-start gap-3 text-sm text-[#172554]">
                    <Checkbox
                        className="mt-0.5"
                        checked={form.data.accepted}
                        onCheckedChange={(checked) => form.setData('accepted', checked === true)}
                    />
                    <span>
                        J’ai lu et j’accepte les conditions de télésuivi cardiovasculaire et le traitement sécurisé de
                        mes données de santé.
                    </span>
                </label>
                {form.errors.accepted && <p className="text-xs text-[#DC2626]">{form.errors.accepted}</p>}

                <Button type="submit" size="lg" className="w-full" disabled={!form.data.accepted || form.processing}>
                    {form.processing ? 'Validation...' : 'Accepter et accéder à mon espace'}
                </Button>
            </form>
        </AuthLayout>
    );
}
