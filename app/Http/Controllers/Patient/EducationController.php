<?php

namespace App\Http\Controllers\Patient;

use App\Http\Controllers\Controller;
use App\Models\Exercise;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EducationController extends Controller
{
    public function nutrition(Request $request): Response
    {
        $user = $request->user();
        $patient = $user->patientProfile()->with('medicalRecord.treatmentRecords')->first();

        if (! $patient) {
            abort(403);
        }

        $treatments = ($patient->medicalRecord?->treatmentRecords ?? collect())
            ->where('is_active', true)
            ->values()
            ->map(fn ($t): array => [
                'id' => $t->id,
                'medication_name' => $t->medication_name,
                'dosage' => $t->dosage,
                'frequency' => $t->frequency,
                'instructions' => $t->instructions,
            ])
            ->all();

        return Inertia::render('Patient/Education/NutritionAndMeds', [
            'treatments' => $treatments,
            'unreadNotificationsCount' => $user->unreadNotifications()->count(),
        ]);
    }

    public function exercises(Request $request): Response
    {
        $user = $request->user();

        $exercises = Exercise::query()
            ->where('is_active', true)
            ->with('exerciseType:id,name,color')
            ->orderBy('exercise_type_id')
            ->orderBy('name')
            ->get()
            ->map(fn (Exercise $ex): array => [
                'id' => $ex->id,
                'name' => $ex->name,
                'type_name' => $ex->exerciseType?->name ?? 'Exercice',
                'description' => $ex->description,
                'objective' => $ex->objective,
                'indications' => $ex->indications,
                'instructions' => $ex->instructions,
                'safety_precautions' => $ex->safety_precautions,
                'equipment_needed' => $ex->equipment_needed,
                'progression_notes' => $ex->progression_notes,
                'default_duration_minutes' => $ex->default_duration_minutes,
                'default_intensity_label' => $ex->default_intensity?->label() ?? 'Légère',
                'video_url' => $ex->video_url,
            ])
            ->all();

        return Inertia::render('Patient/Education/ExercisesLibrary', [
            'exercises' => $exercises,
            'unreadNotificationsCount' => $user->unreadNotifications()->count(),
        ]);
    }
}
