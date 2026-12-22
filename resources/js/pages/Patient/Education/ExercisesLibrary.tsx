import { Head } from '@inertiajs/react';
import { Dumbbell, PlayCircle, ShieldAlert } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PatientLayout } from '@/layouts/PatientLayout';

interface ExerciseItem {
    id: number;
    name: string;
    type_name: string;
    description: string | null;
    objective: string | null;
    instructions: string;
    safety_precautions: string | null;
    equipment_needed: string | null;
    progression_notes: string | null;
    default_duration_minutes: number;
    default_intensity_label: string;
    video_url: string | null;
}

export default function ExercisesLibrary({
    exercises,
    unreadNotificationsCount,
}: {
    exercises: ExerciseItem[];
    unreadNotificationsCount: number;
}) {
    return (
        <PatientLayout unreadNotificationsCount={unreadNotificationsCount}>
            <Head title="Vidéothèque & Exercices" />

            <PageHeader
                title="Vidéothèque & Fiches d’exercices"
                description="Consultez les consignes détaillées et démonstrations vidéo de chaque mouvement."
            />

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {exercises.map((ex) => (
                    <Card key={ex.id} className="flex flex-col justify-between">
                        <CardHeader>
                            <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                    <Badge variant="secondary" className="mb-2">{ex.type_name}</Badge>
                                    <CardTitle>{ex.name}</CardTitle>
                                    <CardDescription className="mt-1">
                                        {ex.default_duration_minutes} min • Intensité {ex.default_intensity_label}
                                    </CardDescription>
                                </div>
                                <Dumbbell className="h-5 w-5 text-[#0EA5E9]" />
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            {ex.video_url && (
                                <a
                                    href={ex.video_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-2 rounded-xl border border-sky-200 bg-[#F0F9FF] px-3.5 py-2.5 text-sm font-semibold text-[#0C4A6E] transition hover:bg-[#E0F2FE]"
                                >
                                    <PlayCircle className="h-5 w-5 text-[#E11D48]" />
                                    Voir la vidéo de démonstration
                                </a>
                            )}

                            {ex.objective && (
                                <p><strong className="text-[#0C4A6E]">Objectif :</strong> {ex.objective}</p>
                            )}
                            {ex.equipment_needed && (
                                <p><strong className="text-[#0C4A6E]">Matériel :</strong> {ex.equipment_needed}</p>
                            )}
                            <div>
                                <p className="font-semibold text-[#0C4A6E]">Réalisation :</p>
                                <p className="mt-1 whitespace-pre-line text-[#475569]">{ex.instructions}</p>
                            </div>
                            {ex.safety_precautions && (
                                <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-950">
                                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                                    <span>{ex.safety_precautions}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </PatientLayout>
    );
}
