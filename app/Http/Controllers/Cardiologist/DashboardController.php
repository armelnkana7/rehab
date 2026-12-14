<?php

namespace App\Http\Controllers\Cardiologist;

use App\Enums\AlertStatus;
use App\Enums\PatientStatus;
use App\Enums\SessionStatus;
use App\Http\Controllers\Controller;
use App\Models\ExerciseSession;
use App\Models\PatientAlert;
use App\Models\PatientProfile;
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
        $cardiologist = $user->cardiologistProfile;

        if (! $cardiologist) {
            abort(403, 'Profil cardiologue introuvable.');
        }

        $patients = PatientProfile::query()
            ->where('cardiologist_profile_id', $cardiologist->id)
            ->with(['user:id,name,email', 'medicalRecord:id,patient_profile_id,nyha_class,heart_failure_type'])
            ->get();

        $patientIds = $patients->pluck('id');

        $activePatientsCount = $patients->where('status', PatientStatus::Active)->count();

        $openAlerts = PatientAlert::query()
            ->whereIn('patient_profile_id', $patientIds)
            ->where('status', '!=', AlertStatus::Resolved)
            ->with('patientProfile.user:id,name')
            ->orderByRaw("FIELD(priority, 'critical', 'high', 'medium', 'low')")
            ->latest()
            ->get();

        $patientsNeedingAttention = $openAlerts->pluck('patient_profile_id')->unique()->count();

        $completedSessionsCount = ExerciseSession::query()
            ->whereIn('patient_profile_id', $patientIds)
            ->where('status', SessionStatus::Completed)
            ->count();

        $recentSessions = ExerciseSession::query()
            ->whereIn('patient_profile_id', $patientIds)
            ->with(['patientProfile.user:id,name', 'scheduledSession:id,title'])
            ->latest('started_at')
            ->limit(6)
            ->get()
            ->map(fn (ExerciseSession $session): array => [
                'id' => $session->id,
                'patient_id' => $session->patient_profile_id,
                'patient_name' => $session->patientProfile?->user?->name ?? '—',
                'title' => $session->scheduledSession?->title ?? 'Séance libre',
                'borg_score' => $session->borg_score,
                'duration_minutes' => (int) round($session->actual_duration_seconds / 60),
                'status_label' => $session->status?->label() ?? 'Terminée',
                'started_at' => $session->started_at?->format('d/m/Y H:i'),
            ])
            ->all();

        return Inertia::render('Cardiologist/Dashboard', [
            'stats' => [
                'total_patients' => $patients->count(),
                'active_patients' => $activePatientsCount,
                'attention_patients' => $patientsNeedingAttention,
                'open_alerts' => $openAlerts->count(),
                'average_adherence' => $this->adherenceService->averageForPatients($patients),
                'completed_sessions' => $completedSessionsCount,
            ],
            'priorityAlerts' => $openAlerts->take(6)->map(fn (PatientAlert $alert): array => [
                'id' => $alert->id,
                'patient_id' => $alert->patient_profile_id,
                'patient_name' => $alert->patientProfile?->user?->name ?? '—',
                'title' => $alert->title,
                'message' => $alert->message,
                'priority' => $alert->priority?->value ?? 'medium',
                'priority_label' => $alert->priority?->label() ?? 'Modérée',
                'status_label' => $alert->status?->label() ?? 'Ouverte',
                'created_at' => $alert->created_at?->format('d/m/Y H:i'),
            ])->values()->all(),
            'recentSessions' => $recentSessions,
            'openAlertsCount' => $openAlerts->count(),
            'unreadNotificationsCount' => $user->unreadNotifications()->count(),
        ]);
    }
}
