import { Head } from '@inertiajs/react';
import { Apple, Droplets, Pill, ShieldAlert, Utensils } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PatientLayout } from '@/layouts/PatientLayout';

interface TreatmentItem {
    id: number;
    medication_name: string;
    dosage: string;
    frequency: string;
    instructions: string | null;
}

export default function NutritionAndMeds({
    treatments,
    unreadNotificationsCount,
}: {
    treatments: TreatmentItem[];
    unreadNotificationsCount: number;
}) {
    return (
        <PatientLayout unreadNotificationsCount={unreadNotificationsCount}>
            <Head title="Nutrition & Médicaments" />

            <PageHeader
                title="Nutrition & Prise des médicaments"
                description="Conseils pratiques d’hygiène de vie adaptés à l’insuffisance cardiaque."
            />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                <Card className="p-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F0F9FF] text-[#0EA5E9]">
                        <Utensils className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#0C4A6E]">Alimentation pauvre en sel</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                        Limitez le sel de table, les cubes d’assaisonnement, charcuteries et plats industriels.
                        Privilégiez les épices naturelles (gingembre, ail, persil, citron).
                    </p>
                </Card>

                <Card className="p-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF1F2] text-[#E11D48]">
                        <Droplets className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#0C4A6E]">Restriction hydrique</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                        Respectez la quantité de liquides prescrite par votre cardiologue (souvent 1 à 1,5 L/jour
                        incluant eau, bouillons, tisanes et jus).
                    </p>
                </Card>

                <Card className="p-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-[#16A34A]">
                        <Apple className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#0C4A6E]">Fruits, légumes &amp; équilibre</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                        Favorisez un régime riche en fruits et légumes frais, céréales complètes et poissons. Évitez
                        l’alcool et les graisses saturées.
                    </p>
                </Card>
            </div>

            <Card className="mt-6">
                <CardHeader>
                    <div className="flex items-center gap-2.5">
                        <Pill className="h-5 w-5 text-[#0EA5E9]" />
                        <CardTitle>Mes médicaments prescrits ({treatments.length})</CardTitle>
                    </div>
                    <CardDescription>
                        Ne modifiez ni n’interrompez jamais votre traitement sans l’avis de votre cardiologue.
                    </CardDescription>
                </CardHeader>
                <CardContent className="divide-y divide-slate-100">
                    {treatments.length === 0 ? (
                        <p className="py-4 text-sm text-[#64748B]">Aucun traitement renseigné pour le moment.</p>
                    ) : (
                        treatments.map((t) => (
                            <div key={t.id} className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center">
                                <div>
                                    <p className="text-base font-semibold text-[#0F172A]">
                                        {t.medication_name} — {t.dosage}
                                    </p>
                                    {t.instructions && <p className="text-xs text-[#64748B]">{t.instructions}</p>}
                                </div>
                                <Badge variant="secondary">{t.frequency}</Badge>
                            </div>
                        ))
                    )}
                    <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-amber-50 p-3.5 text-xs text-amber-950">
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                        <span>
                            Prenez vos médicaments à heure fixe chaque jour et cochez votre pilulier dans l’onglet{' '}
                            <strong>Suivi quotidien</strong>.
                        </span>
                    </div>
                </CardContent>
            </Card>
        </PatientLayout>
    );
}
