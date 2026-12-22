import { Head, useForm } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2, Pause, Play, RotateCcw, ShieldAlert } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { BorgScaleSelector } from '@/components/shared/BorgScaleSelector';
import { PageHeader } from '@/components/shared/PageHeader';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useStopwatch } from '@/hooks/useStopwatch';
import { PatientLayout } from '@/layouts/PatientLayout';

interface SessionRunnerProps {
    session: {
        id: number;
        title: string;
        scheduled_date: string;
        estimated_duration_minutes: number;
        target_intensity_label: string;
        instructions: string | null;
        status: string;
        exercises: Array<{
            exercise_id: number;
            name: string;
            type_name: string;
            duration_minutes: number;
            instructions: string;
            safety_precautions: string;
        }>;
    };
    unreadNotificationsCount: number;
}

export default function SessionRunner({ session, unreadNotificationsCount }: SessionRunnerProps) {
    const stopwatch = useStopwatch(0);
    const [completedIds, setCompletedIds] = useState<number[]>(session.exercises.map((e) => e.exercise_id));

    const form = useForm({
        actual_duration_seconds: session.estimated_duration_minutes * 60,
        borg_score: 12,
        perceived_difficulty: 'mild',
        pre_session_hr: '',
        post_session_hr: '',
        post_session_systolic_bp: '',
        post_session_diastolic_bp: '',
        difficulties_notes: '',
        patient_notes: '',
        completed_exercise_ids: completedIds,
    });

    const toggleExercise = (id: number, checked: boolean) => {
        const next = checked ? Array.from(new Set([...completedIds, id])) : completedIds.filter((i) => i !== id);
        setCompletedIds(next);
        form.setData('completed_exercise_ids', next);
    };

    const handleComplete = (event: FormEvent) => {
        event.preventDefault();
        stopwatch.pause();
        const durationToSave = Math.max(60, stopwatch.seconds || session.estimated_duration_minutes * 60);
        form.transform((data) => ({
            ...data,
            actual_duration_seconds: durationToSave,
            completed_exercise_ids: completedIds,
        }));
        form.post(`/patient/program/sessions/${session.id}/complete`);
    };

    return (
        <PatientLayout unreadNotificationsCount={unreadNotificationsCount}>
            <Head title={`Séance — ${session.title}`} />

            <PageHeader
                title={session.title}
                description={`Durée conseillée : ${session.estimated_duration_minutes} min • Intensité ${session.target_intensity_label}`}
                breadcrumbs={[{ label: 'Mon programme', href: '/patient/program' }, { label: 'Séance guidée' }]}
            />

            <Alert variant="warning" className="mb-6">
                <ShieldAlert className="h-5 w-5" />
                <div>
                    <AlertTitle>Consigne de sécurité</AlertTitle>
                    <AlertDescription>
                        Arrêtez immédiatement l’exercice en cas de douleur thoracique, vertige, malaise ou
                        essoufflement anormal. En cas d’urgence, appelez le <strong>119 (SAMU Cameroun)</strong>.
                    </AlertDescription>
                </div>
            </Alert>

            {/* Chronomètre en temps réel */}
            <Card className="mb-6 border-[#2563EB]/30 bg-gradient-to-br from-white to-[#EFF6FF]/60 p-6 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Chronomètre de séance</p>
                <p className="mt-2 font-mono text-5xl font-bold tracking-tight text-[#123D73] sm:text-6xl">
                    {stopwatch.formatted}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <Button type="button" size="lg" onClick={stopwatch.toggle}>
                        {stopwatch.isRunning ? (
                            <>
                                <Pause className="h-5 w-5" />
                                Pause
                            </>
                        ) : (
                            <>
                                <Play className="h-5 w-5" />
                                {stopwatch.seconds > 0 ? 'Reprendre' : 'Démarrer le chronomètre'}
                            </>
                        )}
                    </Button>
                    <Button type="button" variant="outline" size="lg" onClick={stopwatch.reset}>
                        <RotateCcw className="h-4 w-4" />
                        Réinitialiser
                    </Button>
                </div>
            </Card>

            {/* Exercices prescrits */}
            <div className="mb-6 space-y-4">
                <h2 className="text-lg font-semibold text-[#172554]">Exercices de votre séance</h2>
                {session.exercises.map((ex, idx) => (
                    <Card key={ex.exercise_id}>
                        <CardHeader className="flex flex-row items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                                <Checkbox
                                    className="mt-1"
                                    checked={completedIds.includes(ex.exercise_id)}
                                    onCheckedChange={(checked) => toggleExercise(ex.exercise_id, checked === true)}
                                />
                                <div>
                                    <CardTitle className="text-base">
                                        {idx + 1}. {ex.name}
                                    </CardTitle>
                                    <CardDescription className="mt-0.5">
                                        {ex.type_name} • {ex.duration_minutes} min
                                    </CardDescription>
                                </div>
                            </div>
                            <Badge variant="secondary">{ex.duration_minutes} min</Badge>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <p className="whitespace-pre-line text-sm leading-relaxed text-[#172554]">
                                {ex.instructions}
                            </p>
                            {ex.safety_precautions && (
                                <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                                    <span>{ex.safety_precautions}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Évaluation et validation */}
            <Card>
                <CardHeader>
                    <CardTitle>Bilan et validation de la séance</CardTitle>
                    <CardDescription>
                        Indiquez votre ressenti d’effort (échelle de Borg) pour informer votre cardiologue.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleComplete} className="space-y-6">
                        <BorgScaleSelector
                            value={form.data.borg_score}
                            onChange={(score) => form.setData('borg_score', score)}
                        />

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <Label>Difficulté ressentie</Label>
                                <Select
                                    value={form.data.perceived_difficulty}
                                    onValueChange={(v) => form.setData('perceived_difficulty', v)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Aucune difficulté</SelectItem>
                                        <SelectItem value="mild">Légère</SelectItem>
                                        <SelectItem value="moderate">Modérée</SelectItem>
                                        <SelectItem value="severe">Importante / Sévère</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="pre-hr">Pouls avant séance (bpm)</Label>
                                <Input
                                    id="pre-hr"
                                    type="number"
                                    placeholder="Ex : 66"
                                    value={form.data.pre_session_hr}
                                    onChange={(e) => form.setData('pre_session_hr', e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="post-hr">Pouls après séance (bpm)</Label>
                                <Input
                                    id="post-hr"
                                    type="number"
                                    placeholder="Ex : 96"
                                    value={form.data.post_session_hr}
                                    onChange={(e) => form.setData('post_session_hr', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="post-sys">Pression systolique après (mmHg)</Label>
                                <Input
                                    id="post-sys"
                                    type="number"
                                    placeholder="Ex : 128"
                                    value={form.data.post_session_systolic_bp}
                                    onChange={(e) => form.setData('post_session_systolic_bp', e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="post-dia">Pression diastolique après (mmHg)</Label>
                                <Input
                                    id="post-dia"
                                    type="number"
                                    placeholder="Ex : 78"
                                    value={form.data.post_session_diastolic_bp}
                                    onChange={(e) => form.setData('post_session_diastolic_bp', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="diff-notes">Difficultés ou symptômes rencontrés (optionnel)</Label>
                                <Textarea
                                    id="diff-notes"
                                    value={form.data.difficulties_notes}
                                    onChange={(e) => form.setData('difficulties_notes', e.target.value)}
                                    placeholder="Essoufflement, fatigue musculaire, vertige..."
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="pat-notes">Remarques personnelles (optionnel)</Label>
                                <Textarea
                                    id="pat-notes"
                                    value={form.data.patient_notes}
                                    onChange={(e) => form.setData('patient_notes', e.target.value)}
                                    placeholder="Bonne forme aujourd'hui, récupération rapide..."
                                />
                            </div>
                        </div>

                        <Button type="submit" size="lg" variant="success" className="w-full sm:w-auto" disabled={form.processing}>
                            <CheckCircle2 className="h-5 w-5" />
                            {form.processing ? 'Enregistrement...' : 'Valider ma séance'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </PatientLayout>
    );
}
