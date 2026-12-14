import { Head, Link, router, useForm } from '@inertiajs/react';
import { ClipboardCheck, Plus } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Pagination } from '@/components/shared/Pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { CardiologistLayout } from '@/layouts/CardiologistLayout';
import type { PaginatedResponse } from '@/types';

interface ProgramRow {
    id: number;
    patient_id: number;
    patient_name: string;
    title: string;
    duration_weeks: number;
    sessions_per_week: number;
    starts_at: string | null;
    ends_at: string | null;
    status: string;
    status_label: string;
    sessions_total: number;
    sessions_completed: number;
}

interface ProgramsIndexProps {
    programs: PaginatedResponse<ProgramRow>;
    patients: Array<{ id: number; name: string }>;
    exercises: Array<{ id: number; name: string; default_duration_minutes: number }>;
    intensities: Array<{ value: string; label: string }>;
}

export default function CardiologistProgramsIndex({
    programs,
    patients,
    exercises,
    intensities,
}: ProgramsIndexProps) {
    const [createOpen, setCreateOpen] = useState(false);

    const form = useForm({
        patient_profile_id: patients[0] ? String(patients[0].id) : '',
        title: 'Programme de réadaptation cardiaque',
        description: '',
        objectives: 'Amélioration de la tolérance à l’effort (Borg 11–13) et stabilisation clinique.',
        duration_weeks: 8,
        sessions_per_week: 3,
        starts_at: new Date().toISOString().slice(0, 10),
        target_intensity: 'light',
        target_borg_min: 11,
        target_borg_max: 13,
        exercise_ids: exercises.slice(0, 3).map((e) => e.id),
    });

    const toggleExercise = (id: number, checked: boolean) => {
        const next = checked
            ? Array.from(new Set([...form.data.exercise_ids, id]))
            : form.data.exercise_ids.filter((item) => item !== id);
        form.setData('exercise_ids', next);
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/cardiologist/programs', {
            onSuccess: () => setCreateOpen(false),
        });
    };

    return (
        <CardiologistLayout>
            <Head title="Programmes de réadaptation" />

            <PageHeader
                title="Programmes de réadaptation"
                description="Créez des programmes personnalisés et générez automatiquement le planning de séances."
                breadcrumbs={[{ label: 'Cardiologue', href: '/cardiologist/dashboard' }, { label: 'Programmes' }]}
                actions={
                    <Button type="button" onClick={() => setCreateOpen(true)} disabled={patients.length === 0}>
                        <Plus className="h-4 w-4" />
                        Nouveau programme
                    </Button>
                }
            />

            {programs.data.length === 0 ? (
                <EmptyState
                    icon={<ClipboardCheck className="h-6 w-6" />}
                    title="Aucun programme créé"
                    description="Prescrivez un programme personnalisé à l’un de vos patients."
                    action={
                        patients.length > 0 ? (
                            <Button type="button" onClick={() => setCreateOpen(true)}>
                                Créer un programme
                            </Button>
                        ) : undefined
                    }
                />
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {programs.data.map((program) => {
                        const pct =
                            program.sessions_total > 0
                                ? Math.round((program.sessions_completed / program.sessions_total) * 100)
                                : 0;

                        return (
                            <Card key={program.id}>
                                <CardHeader className="flex flex-row items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <CardTitle className="truncate text-base">{program.title}</CardTitle>
                                        <CardDescription className="mt-1">
                                            <Link
                                                href={`/cardiologist/patients/${program.patient_id}`}
                                                className="font-medium text-[#2563EB] hover:underline"
                                            >
                                                {program.patient_name}
                                            </Link>{' '}
                                            • {program.duration_weeks} sem. • {program.sessions_per_week} séances/sem.
                                        </CardDescription>
                                    </div>
                                    <Badge variant={program.status === 'active' ? 'success' : 'secondary'}>
                                        {program.status_label}
                                    </Badge>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="space-y-1.5">
                                        <div className="flex justify-between text-xs text-[#64748B]">
                                            <span>
                                                Séances : {program.sessions_completed} / {program.sessions_total}
                                            </span>
                                            <span className="font-semibold text-[#172554]">{pct}%</span>
                                        </div>
                                        <Progress value={pct} />
                                    </div>
                                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-[#64748B]">
                                        <span>
                                            Du {program.starts_at} au {program.ends_at}
                                        </span>
                                        <div className="flex gap-2">
                                            {program.status === 'active' && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        router.patch(`/cardiologist/programs/${program.id}/status`, {
                                                            status: 'paused',
                                                        })
                                                    }
                                                >
                                                    Mettre en pause
                                                </Button>
                                            )}
                                            {program.status === 'paused' && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        router.patch(`/cardiologist/programs/${program.id}/status`, {
                                                            status: 'active',
                                                        })
                                                    }
                                                >
                                                    Reprendre
                                                </Button>
                                            )}
                                            <Button asChild size="sm">
                                                <Link href={`/cardiologist/patients/${program.patient_id}`}>Dossier</Link>
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            <Pagination links={programs.links} from={programs.from} to={programs.to} total={programs.total} />

            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>Créer un programme de réadaptation</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Patient</Label>
                            <Select
                                value={form.data.patient_profile_id}
                                onValueChange={(v) => form.setData('patient_profile_id', v)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Sélectionner un patient" />
                                </SelectTrigger>
                                <SelectContent>
                                    {patients.map((p) => (
                                        <SelectItem key={p.id} value={String(p.id)}>
                                            {p.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="pr-title">Intitulé du programme</Label>
                            <Input
                                id="pr-title"
                                required
                                value={form.data.title}
                                onChange={(e) => form.setData('title', e.target.value)}
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="pr-weeks">Durée (semaines)</Label>
                                <Input
                                    id="pr-weeks"
                                    type="number"
                                    min={1}
                                    max={52}
                                    value={form.data.duration_weeks}
                                    onChange={(e) => form.setData('duration_weeks', Number(e.target.value))}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="pr-spw">Séances / semaine</Label>
                                <Input
                                    id="pr-spw"
                                    type="number"
                                    min={1}
                                    max={7}
                                    value={form.data.sessions_per_week}
                                    onChange={(e) => form.setData('sessions_per_week', Number(e.target.value))}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="pr-start">Date de début</Label>
                                <Input
                                    id="pr-start"
                                    type="date"
                                    required
                                    value={form.data.starts_at}
                                    onChange={(e) => form.setData('starts_at', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <Label>Intensité cible</Label>
                                <Select
                                    value={form.data.target_intensity}
                                    onValueChange={(v) => form.setData('target_intensity', v)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {intensities.map((i) => (
                                            <SelectItem key={i.value} value={i.value}>
                                                {i.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="pr-bmin">Borg min</Label>
                                <Input
                                    id="pr-bmin"
                                    type="number"
                                    min={6}
                                    max={18}
                                    value={form.data.target_borg_min}
                                    onChange={(e) => form.setData('target_borg_min', Number(e.target.value))}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="pr-bmax">Borg max</Label>
                                <Input
                                    id="pr-bmax"
                                    type="number"
                                    min={8}
                                    max={20}
                                    value={form.data.target_borg_max}
                                    onChange={(e) => form.setData('target_borg_max', Number(e.target.value))}
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="pr-obj">Objectifs cliniques</Label>
                            <Textarea
                                id="pr-obj"
                                value={form.data.objectives}
                                onChange={(e) => form.setData('objectives', e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Exercices inclus dans chaque séance</Label>
                            <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
                                {exercises.map((ex) => (
                                    <label key={ex.id} className="flex cursor-pointer items-center gap-2 text-sm">
                                        <Checkbox
                                            checked={form.data.exercise_ids.includes(ex.id)}
                                            onCheckedChange={(checked) => toggleExercise(ex.id, checked === true)}
                                        />
                                        <span className="truncate">
                                            {ex.name} ({ex.default_duration_minutes}m)
                                        </span>
                                    </label>
                                ))}
                            </div>
                            {form.errors.exercise_ids && (
                                <p className="text-xs text-[#DC2626]">{form.errors.exercise_ids}</p>
                            )}
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                                Annuler
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing ? 'Création...' : 'Créer & Planifier'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </CardiologistLayout>
    );
}
