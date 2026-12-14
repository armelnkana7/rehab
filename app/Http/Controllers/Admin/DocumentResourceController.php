<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ExerciseIntensity;
use App\Http\Controllers\Controller;
use App\Models\Exercise;
use App\Models\ExerciseType;
use App\Models\MedicalDocument;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DocumentResourceController extends Controller
{
    public function index(): Response
    {
        $exercises = Exercise::query()
            ->with('exerciseType:id,name,color')
            ->orderBy('name')
            ->get()
            ->map(fn (Exercise $exercise): array => [
                'id' => $exercise->id,
                'name' => $exercise->name,
                'exercise_type_id' => $exercise->exercise_type_id,
                'type_name' => $exercise->exerciseType?->name ?? '—',
                'description' => $exercise->description,
                'instructions' => $exercise->instructions,
                'safety_precautions' => $exercise->safety_precautions,
                'default_duration_minutes' => $exercise->default_duration_minutes,
                'default_intensity' => $exercise->default_intensity?->value ?? 'light',
                'default_intensity_label' => $exercise->default_intensity?->label() ?? 'Légère',
                'is_active' => $exercise->is_active,
            ])
            ->all();

        $documents = MedicalDocument::query()
            ->with(['patientProfile.user:id,name', 'uploadedBy:id,name'])
            ->latest()
            ->limit(25)
            ->get()
            ->map(fn (MedicalDocument $doc): array => [
                'id' => $doc->id,
                'title' => $doc->title,
                'category_label' => $doc->category?->label() ?? 'Document',
                'patient_name' => $doc->patientProfile?->user?->name ?? '—',
                'uploaded_by' => $doc->uploadedBy?->name ?? '—',
                'is_visible_to_patient' => $doc->is_visible_to_patient,
                'document_date' => $doc->document_date?->format('d/m/Y') ?? $doc->created_at?->format('d/m/Y'),
            ])
            ->all();

        return Inertia::render('Admin/Documents/Index', [
            'exercises' => $exercises,
            'exerciseTypes' => ExerciseType::query()->orderBy('name')->get(['id', 'name']),
            'intensities' => collect(ExerciseIntensity::cases())->map(fn (ExerciseIntensity $i): array => [
                'value' => $i->value,
                'label' => $i->label(),
            ])->all(),
            'documents' => $documents,
        ]);
    }

    public function storeExercise(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'exercise_type_id' => ['required', 'exists:exercise_types,id'],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'instructions' => ['required', 'string', 'max:3000'],
            'safety_precautions' => ['nullable', 'string', 'max:1000'],
            'default_duration_minutes' => ['required', 'integer', 'min:1', 'max:180'],
            'default_intensity' => ['required', Rule::in(array_column(ExerciseIntensity::cases(), 'value'))],
        ]);

        $slug = Str::slug($validated['name']).'-'.Str::lower(Str::random(4));

        Exercise::create($validated + [
            'slug' => $slug,
            'is_active' => true,
        ]);

        return back()->with('success', 'L’exercice a été ajouté au catalogue clinique.');
    }

    public function toggleExercise(Exercise $exercise): RedirectResponse
    {
        $exercise->update(['is_active' => ! $exercise->is_active]);

        return back()->with('success', 'Le statut de l’exercice a été mis à jour.');
    }
}
