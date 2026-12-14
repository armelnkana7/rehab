<?php

use App\Enums\UserRole;
use App\Models\CardiologistProfile;
use App\Models\Exercise;
use App\Models\PatientProfile;
use App\Models\RehabilitationProgram;
use App\Models\User;
use Database\Seeders\ClinicalCatalogSeeder;
use Database\Seeders\RolePermissionSeeder;

beforeEach(function (): void {
    $this->seed(RolePermissionSeeder::class);
    $this->seed(ClinicalCatalogSeeder::class);

    $this->cardioUser = User::factory()->create(['is_active' => true, 'email_verified_at' => now()]);
    $this->cardioUser->assignRole(UserRole::Cardiologist->value);
    $this->cardiologist = CardiologistProfile::create(['user_id' => $this->cardioUser->id]);
});

it('allows cardiologist to create a patient, view their 10-tab file, and schedule a program', function (): void {
    $this->actingAs($this->cardioUser)
        ->post('/cardiologist/patients', [
            'first_name' => 'Henri',
            'last_name' => 'Lefevre',
            'email' => 'henri.lefevre@example.fr',
            'password' => 'Password123!',
            'heart_failure_type' => 'HFrEF',
            'lvef_percentage' => 35,
            'nyha_class' => 'II',
        ])
        ->assertRedirect();

    $patient = PatientProfile::query()
        ->whereHas('user', fn ($q) => $q->where('email', 'henri.lefevre@example.fr'))
        ->first();

    expect($patient)->not->toBeNull()
        ->and($patient->cardiologist_profile_id)->toBe($this->cardiologist->id);

    $this->actingAs($this->cardioUser)
        ->get("/cardiologist/patients/{$patient->id}")
        ->assertOk();

    $exerciseIds = Exercise::query()->limit(2)->pluck('id')->all();

    $this->actingAs($this->cardioUser)
        ->post('/cardiologist/programs', [
            'patient_profile_id' => $patient->id,
            'title' => 'Réadaptation phase 1',
            'duration_weeks' => 4,
            'sessions_per_week' => 3,
            'starts_at' => now()->toDateString(),
            'target_intensity' => 'light',
            'exercise_ids' => $exerciseIds,
        ])
        ->assertRedirect();

    $program = RehabilitationProgram::query()->where('patient_profile_id', $patient->id)->first();
    expect($program)->not->toBeNull()
        ->and($program->scheduledSessions()->count())->toBe(12);
});

it('forbids a cardiologist from accessing another cardiologist patient file', function (): void {
    $otherCardioUser = User::factory()->create(['is_active' => true, 'email_verified_at' => now()]);
    $otherCardioUser->assignRole(UserRole::Cardiologist->value);
    $otherCardio = CardiologistProfile::create(['user_id' => $otherCardioUser->id]);

    $otherPatientUser = User::factory()->create(['is_active' => true, 'email_verified_at' => now()]);
    $otherPatientUser->assignRole(UserRole::Patient->value);
    $otherPatient = PatientProfile::create([
        'user_id' => $otherPatientUser->id,
        'cardiologist_profile_id' => $otherCardio->id,
    ]);

    $this->actingAs($this->cardioUser)
        ->get("/cardiologist/patients/{$otherPatient->id}")
        ->assertForbidden();
});
