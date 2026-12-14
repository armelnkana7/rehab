<?php

use App\Enums\AlertType;
use App\Enums\SessionStatus;
use App\Enums\UserRole;
use App\Models\CardiologistProfile;
use App\Models\DailyHealthMetric;
use App\Models\Exercise;
use App\Models\PatientAlert;
use App\Models\PatientProfile;
use App\Models\Symptom;
use App\Models\User;
use App\Notifications\ClinicalAlertNotification;
use App\Services\ProgramSchedulerService;
use Database\Seeders\ClinicalCatalogSeeder;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Support\Facades\Notification;

beforeEach(function (): void {
    $this->seed(RolePermissionSeeder::class);
    $this->seed(ClinicalCatalogSeeder::class);

    $this->cardioUser = User::factory()->create(['is_active' => true, 'email_verified_at' => now()]);
    $this->cardioUser->assignRole(UserRole::Cardiologist->value);
    $this->cardiologist = CardiologistProfile::create(['user_id' => $this->cardioUser->id]);

    $this->patientUser = User::factory()->create(['is_active' => true, 'email_verified_at' => now()]);
    $this->patientUser->assignRole(UserRole::Patient->value);
    $this->patient = PatientProfile::create([
        'user_id' => $this->patientUser->id,
        'cardiologist_profile_id' => $this->cardiologist->id,
    ]);
});

it('allows patient to access all patient space pages', function (string $url): void {
    $this->actingAs($this->patientUser)
        ->get($url)
        ->assertOk();
})->with([
    '/patient/dashboard',
    '/patient/medical-profile',
    '/patient/program',
    '/patient/daily-tracking',
    '/patient/progress',
    '/patient/notifications',
]);

it('triggers automatic clinical alerts and cardiologist notifications on abnormal daily metrics', function (): void {
    Notification::fake();

    DailyHealthMetric::create([
        'patient_profile_id' => $this->patient->id,
        'recorded_date' => now()->subDays(2)->toDateString(),
        'weight_kg' => 75.0,
        'fatigue_level' => 2,
        'dyspnea_level' => 1,
    ]);

    $chestPain = Symptom::query()->where('code', 'chest_pain')->firstOrFail();

    $this->actingAs($this->patientUser)
        ->post('/patient/daily-tracking', [
            'recorded_date' => now()->toDateString(),
            'weight_kg' => 77.6,
            'heart_rate_bpm' => 118,
            'systolic_bp' => 176,
            'diastolic_bp' => 102,
            'fatigue_level' => 7,
            'dyspnea_level' => 6,
            'edema_present' => true,
            'medication_taken' => true,
            'symptom_ids' => [$chestPain->id],
            'symptom_severity' => 'severe',
        ])
        ->assertRedirect();

    $types = PatientAlert::query()
        ->where('patient_profile_id', $this->patient->id)
        ->pluck('type')
        ->map(fn ($t) => $t->value)
        ->all();

    expect($types)->toContain(AlertType::WeightGain->value)
        ->toContain(AlertType::BloodPressure->value)
        ->toContain(AlertType::HeartRate->value)
        ->toContain(AlertType::CriticalSymptom->value);

    Notification::assertSentTo($this->cardioUser, ClinicalAlertNotification::class);
});

it('completes a scheduled session, triggers Borg alert if excessive, and isolates sessions between patients', function (): void {
    Notification::fake();

    $exerciseIds = Exercise::query()->limit(2)->pluck('id')->all();
    $program = app(ProgramSchedulerService::class)->createProgram($this->patient, $this->cardiologist, [
        'title' => 'Programme Test',
        'duration_weeks' => 2,
        'sessions_per_week' => 2,
        'starts_at' => now()->toDateString(),
        'target_intensity' => 'light',
        'exercise_ids' => $exerciseIds,
    ]);

    $scheduledSession = $program->scheduledSessions()->firstOrFail();

    // Un autre patient ne peut pas accéder à la séance de ce patient
    $otherUser = User::factory()->create(['is_active' => true, 'email_verified_at' => now()]);
    $otherUser->assignRole(UserRole::Patient->value);
    PatientProfile::create(['user_id' => $otherUser->id]);

    $this->actingAs($otherUser)
        ->get("/patient/program/sessions/{$scheduledSession->id}")
        ->assertForbidden();

    // Le patient propriétaire valide la séance avec un Borg élevé (18)
    $this->actingAs($this->patientUser)
        ->post("/patient/program/sessions/{$scheduledSession->id}/complete", [
            'actual_duration_seconds' => 1500,
            'borg_score' => 18,
            'perceived_difficulty' => 'severe',
            'difficulties_notes' => 'Essoufflement important en fin de marche',
        ])
        ->assertRedirect('/patient/program');

    expect($scheduledSession->fresh()->status)->toBe(SessionStatus::Completed)
        ->and(PatientAlert::query()->where('patient_profile_id', $this->patient->id)->where('type', AlertType::HighBorg)->exists())->toBeTrue();
});
