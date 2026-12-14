<?php

use App\Enums\UserRole;
use App\Models\CardiologistProfile;
use App\Models\Exercise;
use App\Models\PatientProfile;
use App\Models\User;
use App\Notifications\DailyReminderNotification;
use App\Services\ProgramSchedulerService;
use Database\Seeders\ClinicalCatalogSeeder;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Support\Facades\Notification;

beforeEach(function (): void {
    $this->seed(RolePermissionSeeder::class);
    $this->seed(ClinicalCatalogSeeder::class);
});

it('attaches strict HTTP security headers to web responses', function (): void {
    $this->get('/')
        ->assertOk()
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
        ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
        ->assertHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
});

it('exposes the application health endpoint', function (): void {
    $this->get('/up')->assertOk();
});

it('sends daily session reminder notifications via the scheduled command', function (): void {
    Notification::fake();

    $cardioUser = User::factory()->create();
    $cardioUser->assignRole(UserRole::Cardiologist->value);
    $cardiologist = CardiologistProfile::create(['user_id' => $cardioUser->id]);

    $patientUser = User::factory()->create();
    $patientUser->assignRole(UserRole::Patient->value);
    $patient = PatientProfile::create([
        'user_id' => $patientUser->id,
        'cardiologist_profile_id' => $cardiologist->id,
    ]);

    app(ProgramSchedulerService::class)->createProgram($patient, $cardiologist, [
        'title' => 'Programme rappel',
        'duration_weeks' => 1,
        'sessions_per_week' => 1,
        'starts_at' => now()->toDateString(),
        'target_intensity' => 'light',
        'exercise_ids' => Exercise::query()->limit(1)->pluck('id')->all(),
    ]);

    $this->artisan('cardio:send-session-reminders')->assertSuccessful();

    Notification::assertSentTo($patientUser, DailyReminderNotification::class);
});
