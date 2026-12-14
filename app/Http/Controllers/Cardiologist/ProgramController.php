<?php

namespace App\Http\Controllers\Cardiologist;

use App\Enums\ExerciseIntensity;
use App\Enums\ProgramStatus;
use App\Http\Controllers\Controller;
use App\Models\Exercise;
use App\Models\PatientProfile;
use App\Models\RehabilitationProgram;
use App\Services\ProgramSchedulerService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProgramController extends Controller
{
    public function __construct(public ProgramSchedulerService $schedulerService) {}

    public function index(Request $request): Response
    {
        $cardiologist = $request->user()->cardiologistProfile;

        if (! $cardiologist) {
            abort(403);
        }

        $programs = RehabilitationProgram::query()
            ->where('cardiologist_profile_id', $cardiologist->id)
            ->with(['patientProfile.user:id,name', 'scheduledSessions:id,rehabilitation_program_id,status'])
            ->latest()
            ->paginate(12)
            ->through(fn (RehabilitationProgram $program): array => [
                'id' => $program->id,
                'patient_id' => $program->patient_profile_id,
                'patient_name' => $program->patientProfile?->user?->name ?? '—',
                'title' => $program->title,
                'duration_weeks' => $program->duration_weeks,
                'sessions_per_week' => $program->sessions_per_week,
                'starts_at' => $program->starts_at?->format('d/m/Y'),
                'ends_at' => $program->ends_at?->format('d/m/Y'),
                'status' => $program->status?->value ?? 'active',
                'status_label' => $program->status?->label() ?? 'Actif',
                'sessions_total' => $program->scheduledSessions->count(),
                'sessions_completed' => $program->scheduledSessions->filter(fn ($s): bool => $s->status?->value === 'completed')->count(),
            ]);

        $patients = PatientProfile::query()
            ->where('cardiologist_profile_id', $cardiologist->id)
            ->with('user:id,name')
            ->get()
            ->map(fn (PatientProfile $p): array => [
                'id' => $p->id,
                'name' => $p->user?->name ?? "Patient #{$p->id}",
            ])
            ->all();

        return Inertia::render('Cardiologist/Programs/Index', [
            'programs' => $programs,
            'patients' => $patients,
            'exercises' => Exercise::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'default_duration_minutes']),
            'intensities' => collect(ExerciseIntensity::cases())->map(fn (ExerciseIntensity $i): array => [
                'value' => $i->value,
                'label' => $i->label(),
            ])->all(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $cardiologist = $request->user()->cardiologistProfile;

        if (! $cardiologist) {
            abort(403);
        }

        $validated = $request->validate([
            'patient_profile_id' => ['required', 'exists:patient_profiles,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'objectives' => ['nullable', 'string', 'max:2000'],
            'duration_weeks' => ['required', 'integer', 'min:1', 'max:52'],
            'sessions_per_week' => ['required', 'integer', 'min:1', 'max:7'],
            'starts_at' => ['required', 'date'],
            'target_intensity' => ['required', Rule::in(array_column(ExerciseIntensity::cases(), 'value'))],
            'target_borg_min' => ['nullable', 'integer', 'min:6', 'max:18'],
            'target_borg_max' => ['nullable', 'integer', 'min:8', 'max:20'],
            'exercise_ids' => ['required', 'array', 'min:1'],
            'exercise_ids.*' => ['integer', 'exists:exercises,id'],
        ]);

        $patient = PatientProfile::findOrFail($validated['patient_profile_id']);
        Gate::authorize('view', $patient);

        $this->schedulerService->createProgram($patient, $cardiologist, $validated);

        return back()->with('success', 'Le programme de réadaptation et ses séances planifiées ont été créés.');
    }

    public function updateStatus(Request $request, RehabilitationProgram $program): RedirectResponse
    {
        Gate::authorize('update', $program);

        $validated = $request->validate([
            'status' => ['required', Rule::in(array_column(ProgramStatus::cases(), 'value'))],
        ]);

        $program->update(['status' => $validated['status']]);

        return back()->with('success', 'Le statut du programme a été mis à jour.');
    }
}
