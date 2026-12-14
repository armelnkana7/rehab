<?php

use App\Enums\AlertPriority;
use App\Enums\AlertStatus;
use App\Enums\AlertType;
use App\Enums\MedicalDocumentCategory;
use App\Enums\MedicalNoteCategory;
use App\Enums\UserRole;
use App\Models\CardiologistProfile;
use App\Models\MedicalDocument;
use App\Models\MedicalNote;
use App\Models\MedicalRecord;
use App\Models\PatientAlert;
use App\Models\PatientProfile;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\URL;

beforeEach(function (): void {
    $this->seed(RolePermissionSeeder::class);
});

it('strictly isolates medical data between patients and cardiologists', function (): void {
    $cardioUserA = User::factory()->create();
    $cardioUserA->assignRole(UserRole::Cardiologist->value);
    $cardioA = CardiologistProfile::create(['user_id' => $cardioUserA->id]);

    $cardioUserB = User::factory()->create();
    $cardioUserB->assignRole(UserRole::Cardiologist->value);
    $cardioB = CardiologistProfile::create(['user_id' => $cardioUserB->id]);

    $patientUserA = User::factory()->create();
    $patientUserA->assignRole(UserRole::Patient->value);
    $patientA = PatientProfile::create([
        'user_id' => $patientUserA->id,
        'cardiologist_profile_id' => $cardioA->id,
    ]);
    $recordA = MedicalRecord::create(['patient_profile_id' => $patientA->id]);

    $patientUserB = User::factory()->create();
    $patientUserB->assignRole(UserRole::Patient->value);
    $patientB = PatientProfile::create([
        'user_id' => $patientUserB->id,
        'cardiologist_profile_id' => $cardioB->id,
    ]);
    $recordB = MedicalRecord::create(['patient_profile_id' => $patientB->id]);

    $privateNoteA = MedicalNote::create([
        'patient_profile_id' => $patientA->id,
        'author_id' => $cardioUserA->id,
        'title' => 'Note clinique interne',
        'content' => 'Confidentiel médecin',
        'category' => MedicalNoteCategory::Clinical,
        'is_visible_to_patient' => false,
    ]);

    $sharedNoteA = MedicalNote::create([
        'patient_profile_id' => $patientA->id,
        'author_id' => $cardioUserA->id,
        'title' => 'Recommandation partagée',
        'content' => 'Continuez la marche quotidienne.',
        'category' => MedicalNoteCategory::Recommendation,
        'is_visible_to_patient' => true,
    ]);

    $alertA = PatientAlert::create([
        'patient_profile_id' => $patientA->id,
        'cardiologist_profile_id' => $cardioA->id,
        'type' => AlertType::WeightGain,
        'priority' => AlertPriority::High,
        'title' => 'Prise de poids',
        'message' => '+2.2 kg en 48h',
        'status' => AlertStatus::Open,
    ]);

    $documentA = MedicalDocument::create([
        'patient_profile_id' => $patientA->id,
        'uploaded_by' => $cardioUserA->id,
        'title' => 'ECG repos',
        'category' => MedicalDocumentCategory::Ecg,
        'is_visible_to_patient' => false,
    ]);

    // Patient A accède à ses propres données, jamais à celles de Patient B
    expect(Gate::forUser($patientUserA)->allows('view', $patientA))->toBeTrue()
        ->and(Gate::forUser($patientUserA)->allows('view', $recordA))->toBeTrue()
        ->and(Gate::forUser($patientUserA)->allows('view', $sharedNoteA))->toBeTrue()
        ->and(Gate::forUser($patientUserA)->allows('view', $privateNoteA))->toBeFalse()
        ->and(Gate::forUser($patientUserA)->allows('view', $documentA))->toBeFalse()
        ->and(Gate::forUser($patientUserA)->allows('view', $patientB))->toBeFalse()
        ->and(Gate::forUser($patientUserA)->allows('view', $recordB))->toBeFalse();

    // Cardiologue A accède à Patient A uniquement, jamais à Patient B
    expect(Gate::forUser($cardioUserA)->allows('view', $patientA))->toBeTrue()
        ->and(Gate::forUser($cardioUserA)->allows('update', $recordA))->toBeTrue()
        ->and(Gate::forUser($cardioUserA)->allows('update', $alertA))->toBeTrue()
        ->and(Gate::forUser($cardioUserA)->allows('view', $privateNoteA))->toBeTrue()
        ->and(Gate::forUser($cardioUserA)->allows('view', $documentA))->toBeTrue()
        ->and(Gate::forUser($cardioUserA)->allows('view', $patientB))->toBeFalse()
        ->and(Gate::forUser($cardioUserA)->allows('view', $recordB))->toBeFalse();

    // URL non signée ou utilisateur non autorisé sur le téléchargement sécurisé
    $this->actingAs($patientUserB)
        ->get("/documents/{$documentA->id}/download")
        ->assertForbidden();

    $signedUrl = URL::temporarySignedRoute('documents.download', now()->addMinutes(5), ['medicalDocument' => $documentA->id]);

    $this->actingAs($patientUserB)
        ->get($signedUrl)
        ->assertForbidden();
});
