<?php

namespace App\Http\Controllers\Patient;

use App\Enums\OperationalLevel;
use App\Enums\ProgramStatus;
use App\Enums\SessionStatus;
use App\Http\Controllers\Controller;
use App\Models\ExerciseSession;
use App\Models\ExerciseSessionItem;
use App\Models\ScheduledSession;
use App\Services\ClinicalAlertService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProgramController extends Controller
{
    public function __construct(public ClinicalAlertService $alertService) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $patient = $user->patientProfile;

        if (! $patient) {
            abort(403);
        }

        $activeProgram = $patient->rehabilitationPrograms()
            ->where('status', ProgramStatus::Active)
            ->with(['phases', 'scheduledSessions.exercises.exercise.exerciseType'])
            ->latest()
            ->first();

        $upcomingSessions = $activeProgram
            ? $activeProgram->scheduledSessions
                ->filter(fn (ScheduledSession $s): bool => $s->status !== SessionStatus::Completed)
                ->sortBy('scheduled_date')
                ->values()
                ->map(fn (ScheduledSession $s): array => [
                    'id' => $s->id,
                    'title' => $s->title,
                    'scheduled_date' => $s->scheduled_date->format('d/m/Y'),
                    'is_today' => $s->scheduled_date->isToday(),
                    'estimated_duration_minutes' => $s->estimated_duration_minutes,
                    'target_intensity_label' => $s->target_intensity?->label() ?? 'Légère',
                    'status' => $s->status?->value ?? 'scheduled',
                    'status_label' => $s->status?->label() ?? 'Planifiée',
                    'exercises' => $s->exercises->map(fn ($item): array => [
                        'id' => $item->id,
                        'name' => $item->exercise?->name ?? 'Exercice',
                        'duration_minutes' => (int) round($item->prescribed_duration_seconds / 60),
                    ])->all(),
                ])
                ->all()
            : [];

        $history = $patient->exerciseSessions()
            ->with('scheduledSession:id,title')
            ->latest('started_at')
            ->limit(15)
            ->get()
            ->map(fn (ExerciseSession $s): array => [
                'id' => $s->id,
                'title' => $s->scheduledSession?->title ?? 'Séance',
                'started_at' => $s->started_at?->format('d/m/Y H:i'),
                'duration_minutes' => (int) round($s->actual_duration_seconds / 60),
                'borg_score' => $s->borg_score,
                'status_label' => $s->status?->label() ?? 'Terminée',
            ])
            ->all();

        $calendarSessions = $activeProgram
            ? $activeProgram->scheduledSessions
                ->sortBy('scheduled_date')
                ->values()
                ->map(fn (ScheduledSession $s): array => [
                    'id' => $s->id,
                    'title' => $s->title,
                    'iso_date' => $s->scheduled_date->toDateString(),
                    'scheduled_date' => $s->scheduled_date->format('d/m/Y'),
                    'status' => $s->status?->value ?? 'scheduled',
                    'status_label' => $s->status?->label() ?? 'Planifiée',
                ])
                ->all()
            : [];

        return Inertia::render('Patient/Program/Index', [
            'program' => $activeProgram ? [
                'id' => $activeProgram->id,
                'title' => $activeProgram->title,
                'description' => $activeProgram->description,
                'objectives' => $activeProgram->objectives,
                'duration_weeks' => $activeProgram->duration_weeks,
                'sessions_per_week' => $activeProgram->sessions_per_week,
                'starts_at' => $activeProgram->starts_at?->format('d/m/Y'),
                'ends_at' => $activeProgram->ends_at?->format('d/m/Y'),
            ] : null,
            'upcomingSessions' => $upcomingSessions,
            'calendarSessions' => $calendarSessions,
            'history' => $history,
            'unreadNotificationsCount' => $user->unreadNotifications()->count(),
        ]);
    }

    public function showSession(Request $request, ScheduledSession $scheduledSession): Response
    {
        $patient = $request->user()->patientProfile;

        if (! $patient || $scheduledSession->patient_profile_id !== $patient->id) {
            abort(403);
        }

        $scheduledSession->load('exercises.exercise.exerciseType');

        return Inertia::render('Patient/Program/SessionRunner', [
            'session' => [
                'id' => $scheduledSession->id,
                'title' => $scheduledSession->title,
                'scheduled_date' => $scheduledSession->scheduled_date->format('d/m/Y'),
                'estimated_duration_minutes' => $scheduledSession->estimated_duration_minutes,
                'target_intensity_label' => $scheduledSession->target_intensity?->label() ?? 'Légère',
                'instructions' => $scheduledSession->instructions,
                'status' => $scheduledSession->status?->value ?? 'scheduled',
                'exercises' => $scheduledSession->exercises->map(fn ($item): array => [
                    'exercise_id' => $item->exercise_id,
                    'name' => $item->exercise?->name ?? 'Exercice',
                    'type_name' => $item->exercise?->exerciseType?->name ?? 'Activité',
                    'duration_minutes' => (int) round($item->prescribed_duration_seconds / 60),
                    'instructions' => $item->exercise?->instructions ?? '',
                    'safety_precautions' => $item->exercise?->safety_precautions ?? '',
                ])->all(),
            ],
            'unreadNotificationsCount' => $request->user()->unreadNotifications()->count(),
        ]);
    }

    public function completeSession(Request $request, ScheduledSession $scheduledSession): RedirectResponse
    {
        $patient = $request->user()->patientProfile;

        if (! $patient || $scheduledSession->patient_profile_id !== $patient->id) {
            abort(403);
        }

        $validated = $request->validate([
            'actual_duration_seconds' => ['required', 'integer', 'min:30', 'max:14400'],
            'borg_score' => ['required', 'integer', 'min:6', 'max:20'],
            'perceived_difficulty' => ['required', Rule::in(['none', 'mild', 'moderate', 'severe'])],
            'pre_session_hr' => ['nullable', 'integer', 'min:35', 'max:200'],
            'post_session_hr' => ['nullable', 'integer', 'min:35', 'max:220'],
            'post_session_systolic_bp' => ['nullable', 'integer', 'min:60', 'max:260'],
            'post_session_diastolic_bp' => ['nullable', 'integer', 'min:35', 'max:160'],
            'difficulties_notes' => ['nullable', 'string', 'max:1500'],
            'patient_notes' => ['nullable', 'string', 'max:1500'],
            'completed_exercise_ids' => ['nullable', 'array'],
            'completed_exercise_ids.*' => ['integer', 'exists:exercises,id'],
        ]);

        $operationalLevel = match (true) {
            $validated['borg_score'] >= 17 || $validated['perceived_difficulty'] === 'severe' => OperationalLevel::Red,
            $validated['borg_score'] >= 15 || $validated['perceived_difficulty'] === 'moderate' || ! empty($validated['difficulties_notes']) => OperationalLevel::Orange,
            default => OperationalLevel::Green,
        };

        $exerciseSession = DB::transaction(function () use ($scheduledSession, $patient, $validated, $operationalLevel): ExerciseSession {
            $session = ExerciseSession::create([
                'scheduled_session_id' => $scheduledSession->id,
                'patient_profile_id' => $patient->id,
                'started_at' => now()->subSeconds($validated['actual_duration_seconds']),
                'completed_at' => now(),
                'actual_duration_seconds' => $validated['actual_duration_seconds'],
                'borg_score' => $validated['borg_score'],
                'perceived_difficulty' => $validated['perceived_difficulty'],
                'operational_level' => $operationalLevel,
                'pre_session_hr' => $validated['pre_session_hr'] ?? null,
                'post_session_hr' => $validated['post_session_hr'] ?? null,
                'post_session_systolic_bp' => $validated['post_session_systolic_bp'] ?? null,
                'post_session_diastolic_bp' => $validated['post_session_diastolic_bp'] ?? null,
                'difficulties_notes' => $validated['difficulties_notes'] ?? null,
                'patient_notes' => $validated['patient_notes'] ?? null,
                'status' => SessionStatus::Completed,
            ]);

            $completedIds = $validated['completed_exercise_ids'] ?? [];
            foreach ($scheduledSession->exercises as $scheduledExercise) {
                ExerciseSessionItem::create([
                    'exercise_session_id' => $session->id,
                    'exercise_id' => $scheduledExercise->exercise_id,
                    'actual_duration_seconds' => $scheduledExercise->prescribed_duration_seconds,
                    'is_completed' => empty($completedIds) || in_array($scheduledExercise->exercise_id, $completedIds, true),
                ]);
            }

            $scheduledSession->update(['status' => SessionStatus::Completed]);

            return $session;
        });

        $this->alertService->evaluateExerciseSession($exerciseSession);

        return redirect('/patient/program')->with('success', 'Bravo ! Votre séance a été validée et transmise à votre cardiologue.');
    }
}
