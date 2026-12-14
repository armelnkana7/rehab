<?php

use App\Enums\UserRole;
use App\Models\CardiologistProfile;
use App\Models\MedicalRecord;
use App\Models\MedicationLog;
use App\Models\Message;
use App\Models\PatientProfile;
use App\Models\TreatmentRecord;
use App\Models\User;
use Database\Seeders\ClinicalCatalogSeeder;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

beforeEach(function (): void {
    $this->seed(RolePermissionSeeder::class);
    $this->seed(ClinicalCatalogSeeder::class);
});

it('allows login with username or formatted phone number', function (): void {
    $user = User::factory()->create([
        'username' => 'jean.rehab',
        'email' => null,
        'phone' => '06 45 67 89 01',
        'password' => Hash::make('Password123!'),
        'is_active' => true,
        'email_verified_at' => now(),
        'consent_accepted_at' => now(),
    ]);
    $user->assignRole(UserRole::Patient->value);
    PatientProfile::create(['user_id' => $user->id]);

    // Connexion par username
    $this->post('/login', [
        'email' => 'jean.rehab',
        'password' => 'Password123!',
    ])->assertRedirect('/dashboard');
    $this->assertAuthenticatedAs($user);

    $this->post('/logout');

    // Connexion par téléphone avec espaces
    $this->post('/login', [
        'email' => '06 45 67 89 01',
        'password' => 'Password123!',
    ])->assertRedirect('/dashboard');
    $this->assertAuthenticatedAs($user);

    $this->post('/logout');

    // Connexion par téléphone sans espaces
    $this->post('/login', [
        'email' => '0645678901',
        'password' => 'Password123!',
    ])->assertRedirect('/dashboard');
    $this->assertAuthenticatedAs($user);
});

it('requires patient medical consent before accessing dashboard', function (): void {
    $patientUser = User::factory()->create([
        'is_active' => true,
        'email_verified_at' => now(),
        'consent_accepted_at' => null,
    ]);
    $patientUser->assignRole(UserRole::Patient->value);
    PatientProfile::create(['user_id' => $patientUser->id]);

    $this->actingAs($patientUser)
        ->get('/patient/dashboard')
        ->assertRedirect('/patient/consent');

    $this->actingAs($patientUser)
        ->post('/patient/consent', ['accepted' => true])
        ->assertRedirect('/patient/dashboard');

    expect($patientUser->fresh()->consent_accepted_at)->not->toBeNull();
});

it('encrypts sensitive medical records and messages at rest, supports pillbox and clinical report', function (): void {
    $cardioUser = User::factory()->create(['is_active' => true, 'email_verified_at' => now()]);
    $cardioUser->assignRole(UserRole::Cardiologist->value);
    $cardiologist = CardiologistProfile::create(['user_id' => $cardioUser->id]);

    $patientUser = User::factory()->create(['is_active' => true, 'email_verified_at' => now()]);
    $patientUser->assignRole(UserRole::Patient->value);
    $patient = PatientProfile::create([
        'user_id' => $patientUser->id,
        'cardiologist_profile_id' => $cardiologist->id,
    ]);

    $record = MedicalRecord::create([
        'patient_profile_id' => $patient->id,
        'medical_history' => 'Insuffisance cardiaque secrète confidentielle',
    ]);

    // Vérifie le chiffrement en base brute
    $rawHistory = DB::table('medical_records')->where('id', $record->id)->value('medical_history');
    expect($rawHistory)->not->toBe('Insuffisance cardiaque secrète confidentielle')
        ->and($record->fresh()->medical_history)->toBe('Insuffisance cardiaque secrète confidentielle');

    // Messagerie chiffrée Patient -> Cardiologue
    $this->actingAs($patientUser)
        ->post('/patient/messages', ['body' => 'Bonjour docteur, petite question sur ma séance.'])
        ->assertRedirect();

    $message = Message::query()->where('patient_profile_id', $patient->id)->firstOrFail();
    $rawBody = DB::table('messages')->where('id', $message->id)->value('body');
    expect($rawBody)->not->toBe('Bonjour docteur, petite question sur ma séance.')
        ->and($message->body)->toBe('Bonjour docteur, petite question sur ma séance.');

    // Pilulier par médicament
    $treatment = TreatmentRecord::create([
        'medical_record_id' => $record->id,
        'medication_name' => 'Bisoprolol',
        'dosage' => '5 mg',
        'frequency' => '1x/j',
        'is_active' => true,
    ]);

    $this->actingAs($patientUser)
        ->post("/patient/medications/{$treatment->id}/toggle")
        ->assertRedirect();

    expect(MedicationLog::query()->where('treatment_record_id', $treatment->id)->where('taken', true)->exists())->toBeTrue();

    // Bilan clinique 30j imprimable/PDF
    $this->actingAs($cardioUser)
        ->get("/cardiologist/patients/{$patient->id}/report")
        ->assertOk();
});
