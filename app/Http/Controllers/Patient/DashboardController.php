<?php

namespace App\Http\Controllers\Patient;

use App\Enums\ProgramStatus;
use App\Enums\SessionStatus;
use App\Http\Controllers\Controller;
use App\Models\MedicalNote;
use App\Models\ScheduledSession;
use App\Services\AdherenceCalculatorService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(public AdherenceCalculatorService $adherenceService) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $patient = $user->patientProfile;

        if (! $patient) {
            abort(403, 'Profil patient introuvable.');
        }

        $activeProgram = $patient->rehabilitationPrograms()
            ->where('status', ProgramStatus::Active)
            ->latest()
            ->first();

        $totalSessions = $activeProgram ? $activeProgram->scheduledSessions()->count() : 0;
        $completedSessions = $activeProgram
            ? $activeProgram->scheduledSessions()->where('status', SessionStatus::Completed)->count()
            : 0;
        $remainingSessions = max(0, $totalSessions - $completedSessions);
        $progressPercentage = $totalSessions > 0 ? (int) round(($completedSessions / $totalSessions) * 100) : 0;

        $todaySessions = $patient->scheduledSessions()
            ->whereDate('scheduled_date', now()->toDateString())
            ->with('exercises.exercise:id,name')
            ->get()
            ->map(fn (ScheduledSession $s): array => [
                'id' => $s->id,
                'title' => $s->title,
                'estimated_duration_minutes' => $s->estimated_duration_minutes,
                'target_intensity_label' => $s->target_intensity?->label() ?? 'Légère',
                'status' => $s->status?->value ?? 'scheduled',
                'status_label' => $s->status?->label() ?? 'Planifiée',
                'exercises_count' => $s->exercises->count(),
            ])
            ->all();

        $latestMetric = $patient->dailyHealthMetrics()->latest('recorded_date')->first();
        $latestVital = $patient->vitalSigns()->latest('recorded_at')->first();

        $recommendations = $patient->medicalNotes()
            ->where('is_visible_to_patient', true)
            ->with('author:id,name')
            ->latest()
            ->limit(4)
            ->get()
            ->map(fn (MedicalNote $note): array => [
                'id' => $note->id,
                'title' => $note->title,
                'content' => $note->content,
                'author_name' => $note->author?->name ?? 'Votre cardiologue',
                'created_at' => $note->created_at?->format('d/m/Y'),
            ])
            ->all();

        return Inertia::render('Patient/Dashboard', [
            'greetingName' => $user->first_name ?: $user->name,
            'program' => $activeProgram ? [
                'id' => $activeProgram->id,
                'title' => $activeProgram->title,
                'objectives' => $activeProgram->objectives,
                'progress_percentage' => $progressPercentage,
                'completed_sessions' => $completedSessions,
                'remaining_sessions' => $remainingSessions,
                'total_sessions' => $totalSessions,
            ] : null,
            'adherence' => $this->adherenceService->forPatient($patient),
            'todaySessions' => $todaySessions,
            'latestMeasurements' => [
                'date' => $latestMetric?->recorded_date?->format('d/m/Y'),
                'weight_kg' => $latestMetric?->weight_kg,
                'fatigue_level' => $latestMetric?->fatigue_level,
                'dyspnea_level' => $latestMetric?->dyspnea_level,
                'heart_rate_bpm' => $latestVital?->heart_rate_bpm,
                'systolic_bp' => $latestVital?->systolic_bp,
                'diastolic_bp' => $latestVital?->diastolic_bp,
            ],
            'recommendations' => $recommendations,
            'unreadNotificationsCount' => $user->unreadNotifications()->count(),
        ]);
    }
}
