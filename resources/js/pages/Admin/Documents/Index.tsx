import { Head, router, useForm } from '@inertiajs/react';
import { Dumbbell, FileText, Plus } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { AdminLayout } from '@/layouts/AdminLayout';

interface ExerciseItem {
    id: number;
    name: string;
    type_name: string;
    description: string | null;
    instructions: string;
    default_duration_minutes: number;
    default_intensity_label: string;
    is_active: boolean;
}

interface DocumentItem {
    id: number;
    title: string;
    category_label: string;
    patient_name: string;
    uploaded_by: string;
    is_visible_to_patient: boolean;
    document_date: string | null;
}

interface DocumentsResourcesProps {
    exercises: ExerciseItem[];
    exerciseTypes: Array<{ id: number; name: string }>;
    intensities: Array<{ value: string; label: string }>;
    documents: DocumentItem[];
}

export default function DocumentsIndex({
    exercises,
    exerciseTypes,
    intensities,
    documents,
}: DocumentsResourcesProps) {
    const [modalOpen, setModalOpen] = useState(false);

    const form = useForm({
        exercise_type_id: exerciseTypes[0] ? String(exerciseTypes[0].id) : '',
        name: '',
        description: '',
        instructions: '',
        safety_precautions: '',
        default_duration_minutes: 15,
        default_intensity: 'light',
    });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/admin/documents/exercises', {
            onSuccess: () => {
                form.reset();
                setModalOpen(false);
            },
        });
    };

    return (
        <AdminLayout>
            <Head title="Documents & Ressources cliniques" />

            <PageHeader
                title="Documents & Ressources"
                description="Catalogue d’exercices prescriptibles et inventaire des documents médicaux privés."
                breadcrumbs={[{ label: 'Administration', href: '/admin/dashboard' }, { label: 'Documents & Ressources' }]}
                actions={
                    <Button type="button" onClick={() => setModalOpen(true)}>
                        <Plus className="h-4 w-4" />
                        Nouvel exercice
                    </Button>
                }
            />

            <Tabs defaultValue="exercises">
                <TabsList>
                    <TabsTrigger value="exercises">
                        <Dumbbell className="h-4 w-4" />
                        Catalogue d’exercices ({exercises.length})
                    </TabsTrigger>
                    <TabsTrigger value="documents">
                        <FileText className="h-4 w-4" />
                        Documents médicaux ({documents.length})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="exercises">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {exercises.map((exercise) => (
                            <Card key={exercise.id}>
                                <CardHeader className="flex flex-row items-start justify-between gap-3">
                                    <div>
                                        <CardTitle className="text-base">{exercise.name}</CardTitle>
                                        <CardDescription className="mt-1">
                                            {exercise.type_name} • {exercise.default_duration_minutes} min •{' '}
                                            {exercise.default_intensity_label}
                                        </CardDescription>
                                    </div>
                                    <Badge variant={exercise.is_active ? 'success' : 'muted'}>
                                        {exercise.is_active ? 'Actif' : 'Archivé'}
                                    </Badge>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {exercise.description && (
                                        <p className="text-sm text-[#64748B]">{exercise.description}</p>
                                    )}
                                    <div className="flex justify-end">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                router.patch(`/admin/documents/exercises/${exercise.id}/toggle`)
                                            }
                                        >
                                            {exercise.is_active ? 'Désactiver' : 'Réactiver'}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="documents">
                    <Card className="p-4">
                        {documents.length === 0 ? (
                            <p className="py-8 text-center text-sm text-[#64748B]">
                                Aucun document médical téléversé pour le moment.
                            </p>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {documents.map((doc) => (
                                    <div
                                        key={doc.id}
                                        className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                                    >
                                        <div>
                                            <p className="font-medium text-[#172554]">{doc.title}</p>
                                            <p className="text-xs text-[#64748B]">
                                                Patient : {doc.patient_name} • Ajouté par {doc.uploaded_by} •{' '}
                                                {doc.document_date}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="secondary">{doc.category_label}</Badge>
                                            <Badge variant={doc.is_visible_to_patient ? 'success' : 'muted'}>
                                                {doc.is_visible_to_patient ? 'Partagé patient' : 'Interne médecin'}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                </TabsContent>
            </Tabs>

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Ajouter un exercice au catalogue</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="ex-name">Nom de l’exercice</Label>
                            <Input
                                id="ex-name"
                                required
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                            />
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Catégorie</Label>
                                <Select
                                    value={form.data.exercise_type_id}
                                    onValueChange={(v) => form.setData('exercise_type_id', v)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {exerciseTypes.map((type) => (
                                            <SelectItem key={type.id} value={String(type.id)}>
                                                {type.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Intensité par défaut</Label>
                                <Select
                                    value={form.data.default_intensity}
                                    onValueChange={(v) => form.setData('default_intensity', v)}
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
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="ex-dur">Durée par défaut (minutes)</Label>
                            <Input
                                id="ex-dur"
                                type="number"
                                min={1}
                                max={180}
                                value={form.data.default_duration_minutes}
                                onChange={(e) => form.setData('default_duration_minutes', Number(e.target.value))}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="ex-desc">Description courte</Label>
                            <Input
                                id="ex-desc"
                                value={form.data.description}
                                onChange={(e) => form.setData('description', e.target.value)}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="ex-inst">Instructions étape par étape</Label>
                            <Textarea
                                id="ex-inst"
                                required
                                value={form.data.instructions}
                                onChange={(e) => form.setData('instructions', e.target.value)}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="ex-safe">Précautions de sécurité</Label>
                            <Textarea
                                id="ex-safe"
                                value={form.data.safety_precautions}
                                onChange={(e) => form.setData('safety_precautions', e.target.value)}
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                                Annuler
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                Ajouter
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
