<?php

namespace App\Http\Controllers\Patient;

use App\Enums\SessionStatus;
use App\Http\Controllers\Controller;
use App\Services\AdherenceCalculatorService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProgressController extends Controller
{
    public function __construct(public AdherenceCalculatorService $adherenceService) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $patient = $user->patientProfile;

        if (! $patient) {
            abort(403);
        }

        $completedSessions = $patient->exerciseSessions()
            ->where('status', SessionStatus::Completed)
            ->orderBy('started_at')
            ->get();

        $totalMinutes = (int) round($completedSessions->sum('actual_duration_seconds') / 60);
        $avgBorg = $completedSessions->whereNotNull('borg_score')->avg('borg_score');

        $metricsChart = $patient->dailyHealthMetrics()
            ->orderBy('recorded_date')
            ->limit(30)
            ->get()
            ->map(fn ($m): array => [
                'date' => $m->recorded_date->format('d/m'),
                'weight' => $m->weight_kg ? (float) $m->weight_kg : null,
                'fatigue' => $m->fatigue_level,
                'dyspnea' => $m->dyspnea_level,
            ])
            ->all();

        $vitalsChart = $patient->vitalSigns()
            ->orderBy('recorded_at')
            ->limit(30)
            ->get()
            ->map(fn ($v): array => [
                'date' => $v->recorded_at->format('d/m'),
                'hr' => $v->heart_rate_bpm,
                'systolic' => $v->systolic_bp,
                'diastolic' => $v->diastolic_bp,
            ])
            ->all();

        $borgChart = $completedSessions
            ->whereNotNull('borg_score')
            ->values()
            ->map(fn ($s): array => [
                'date' => $s->started_at->format('d/m'),
                'borg' => $s->borg_score,
                'duration' => (int) round($s->actual_duration_seconds / 60),
            ])
            ->all();

        return Inertia::render('Patient/Progress/Index', [
            'summary' => [
                'adherence' => $this->adherenceService->forPatient($patient),
                'completed_sessions' => $completedSessions->count(),
                'total_minutes' => $totalMinutes,
                'average_borg' => $avgBorg ? round((float) $avgBorg, 1) : null,
            ],
            'charts' => [
                'metrics' => $metricsChart,
                'vitals' => $vitalsChart,
                'borg' => $borgChart,
            ],
            'unreadNotificationsCount' => $user->unreadNotifications()->count(),
        ]);
    }
}
