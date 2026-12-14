<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AlertStatus;
use App\Enums\PatientStatus;
use App\Enums\SessionStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\CardiologistProfile;
use App\Models\Establishment;
use App\Models\ExerciseSession;
use App\Models\PatientAlert;
use App\Models\PatientProfile;
use App\Models\RehabilitationProgram;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Activitylog\Models\Activity;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $totalUsers = User::query()->count();
        $activePatients = PatientProfile::query()->where('status', PatientStatus::Active)->count();
        $totalCardiologists = CardiologistProfile::query()->count();
        $activeEstablishments = Establishment::query()->where('is_active', true)->count();
        $openAlerts = PatientAlert::query()->where('status', '!=', AlertStatus::Resolved)->count();
        $activePrograms = RehabilitationProgram::query()->where('status', 'active')->count();
        $completedSessions = ExerciseSession::query()->where('status', SessionStatus::Completed)->count();

        $sessionsByDay = collect(range(13, 0))->map(function (int $daysAgo): array {
            $date = now()->subDays($daysAgo);

            return [
                'date' => $date->format('d/m'),
                'sessions' => ExerciseSession::query()
                    ->whereDate('started_at', $date->toDateString())
                    ->where('status', SessionStatus::Completed)
                    ->count(),
            ];
        })->values()->all();

        $usersByRole = collect(UserRole::cases())->map(fn (UserRole $role): array => [
            'role' => $role->label(),
            'count' => User::role($role->value)->count(),
        ])->values()->all();

        $recentActivities = Activity::query()
            ->with('causer:id,name')
            ->latest()
            ->limit(8)
            ->get()
            ->map(fn (Activity $activity): array => [
                'id' => $activity->id,
                'description' => $activity->description,
                'log_name' => $activity->log_name,
                'event' => $activity->event,
                'causer_name' => $activity->causer?->name ?? 'Système',
                'created_at' => $activity->created_at?->format('d/m/Y H:i'),
            ])
            ->all();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'total_users' => $totalUsers,
                'active_patients' => $activePatients,
                'total_cardiologists' => $totalCardiologists,
                'active_establishments' => $activeEstablishments,
                'open_alerts' => $openAlerts,
                'active_programs' => $activePrograms,
                'completed_sessions' => $completedSessions,
            ],
            'sessionsByDay' => $sessionsByDay,
            'usersByRole' => $usersByRole,
            'recentActivities' => $recentActivities,
        ]);
    }
}
