import { Head, useForm } from '@inertiajs/react';
import { CheckCircle2, ClipboardCheck } from 'lucide-react';
import type { FormEvent } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { PatientLayout } from '@/layouts/PatientLayout';

interface SurveyData {
    ease_of_use: number;
    clarity_of_instructions: number;
    exercise_accessibility: number;
    overall_satisfaction: number;
    perceived_usefulness: number;
    would_continue: boolean;
    technical_difficulties: string;
    comments: string;
    submitted_at?: string;
}

const QUESTIONS: Array<{ key: keyof Pick<SurveyData, 'ease_of_use' | 'clarity_of_instructions' | 'exercise_accessibility' | 'overall_satisfaction' | 'perceived_usefulness'>; label: string }> = [
    { key: 'ease_of_use', label: 'Facilité d’utilisation de l’application' },
    { key: 'clarity_of_instructions', label: 'Compréhension des consignes et exercices' },
    { key: 'exercise_accessibility', label: 'Accessibilité des exercices et fonctionnalités' },
    { key: 'perceived_usefulness', label: 'Utilité perçue du suivi numérique à domicile' },
    { key: 'overall_satisfaction', label: 'Satisfaction globale' },
];

export default function AcceptabilityIndex({
    survey,
    unreadNotificationsCount,
}: {
    survey: SurveyData | null;
    unreadNotificationsCount: number;
}) {
    const form = useForm({
        ease_of_use: survey?.ease_of_use ?? 5,
        clarity_of_instructions: survey?.clarity_of_instructions ?? 5,
        exercise_accessibility: survey?.exercise_accessibility ?? 5,
        overall_satisfaction: survey?.overall_satisfaction ?? 5,
        perceived_usefulness: survey?.perceived_usefulness ?? 5,
        would_continue: survey?.would_continue ?? true,
        technical_difficulties: survey?.technical_difficulties ?? '',
        comments: survey?.comments ?? '',
    });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/patient/acceptability', { preserveScroll: true });
    };

    return (
        <PatientLayout unreadNotificationsCount={unreadNotificationsCount}>
            <Head title="Questionnaire d’acceptabilité (S12)" />

            <PageHeader
                title="Questionnaire de fin de programme (S12)"
                description="Votre avis aide l’équipe médicale à améliorer l’accompagnement Cardio Rehab."
                actions={
                    survey?.submitted_at ? (
                        <Badge variant="success">Soumis le {survey.submitted_at}</Badge>
                    ) : undefined
                }
            />

            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2.5">
                        <ClipboardCheck className="h-5 w-5 text-[#0EA5E9]" />
                        <CardTitle>Évaluez votre expérience (1 = Pas du tout, 5 = Tout à fait)</CardTitle>
                    </div>
                    <CardDescription>Répondez librement à chaque critère ci-dessous.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-4">
                            {QUESTIONS.map((q) => (
                                <div key={q.key} className="rounded-xl border border-slate-200 p-4">
                                    <Label className="text-sm font-semibold">{q.label}</Label>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {[1, 2, 3, 4, 5].map((score) => (
                                            <button
                                                key={score}
                                                type="button"
                                                onClick={() => form.setData(q.key, score)}
                                                className={`min-h-[44px] min-w-[48px] cursor-pointer rounded-xl border px-3 text-sm font-bold transition ${
                                                    form.data[q.key] === score
                                                        ? 'border-[#0EA5E9] bg-[#0EA5E9] text-white shadow-xs'
                                                        : 'border-slate-200 bg-white text-[#0F172A] hover:bg-[#F0F9FF]'
                                                }`}
                                            >
                                                {score}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <label className="flex items-center justify-between rounded-xl border border-slate-200 p-4 text-sm">
                            <span className="font-medium">Souhaitez-vous continuer à utiliser l’application ?</span>
                            <Switch
                                checked={form.data.would_continue}
                                onCheckedChange={(v) => form.setData('would_continue', v)}
                            />
                        </label>

                        <div className="space-y-1.5">
                            <Label>Difficultés techniques ou pratiques rencontrées (optionnel)</Label>
                            <Textarea
                                value={form.data.technical_difficulties}
                                onChange={(e) => form.setData('technical_difficulties', e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Commentaires libres (optionnel)</Label>
                            <Textarea
                                value={form.data.comments}
                                onChange={(e) => form.setData('comments', e.target.value)}
                            />
                        </div>

                        <Button type="submit" size="lg" disabled={form.processing}>
                            <CheckCircle2 className="h-5 w-5" />
                            {form.processing ? 'Envoi...' : 'Enregistrer mon avis'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </PatientLayout>
    );
}
