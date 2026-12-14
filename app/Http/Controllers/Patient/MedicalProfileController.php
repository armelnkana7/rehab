<?php

namespace App\Http\Controllers\Patient;

use App\Http\Controllers\Controller;
use App\Models\MedicalDocument;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Inertia\Inertia;
use Inertia\Response;

class MedicalProfileController extends Controller
{
    public function show(Request $request): Response
    {
        $user = $request->user();
        $patient = $user->patientProfile;

        if (! $patient) {
            abort(403);
        }

        $patient->load([
            'cardiologist.user:id,name,email,phone',
            'establishment:id,name,city,phone',
            'medicalRecord.diagnoses',
            'medicalRecord.treatmentRecords' => fn ($q) => $q->where('is_active', true),
            'medicalDocuments' => fn ($q) => $q->where('is_visible_to_patient', true)->with('media')->latest(),
        ]);

        $record = $patient->medicalRecord;

        return Inertia::render('Patient/MedicalProfile', [
            'personal' => [
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'date_of_birth' => $patient->date_of_birth?->format('d/m/Y'),
                'height_cm' => $patient->height_cm,
                'baseline_weight_kg' => $patient->baseline_weight_kg,
                'emergency_contact_name' => $patient->emergency_contact_name,
                'emergency_contact_phone' => $patient->emergency_contact_phone,
                'enrollment_date' => $patient->enrollment_date?->format('d/m/Y'),
            ],
            'cardiologist' => $patient->cardiologist ? [
                'name' => $patient->cardiologist->user?->name ?? '—',
                'specialty' => $patient->cardiologist->specialty,
                'phone' => $patient->cardiologist->user?->phone,
                'email' => $patient->cardiologist->user?->email,
                'establishment' => $patient->establishment?->name,
            ] : null,
            'medicalRecord' => $record ? [
                'heart_failure_label' => $record->heart_failure_type?->label() ?? 'Non renseigné',
                'lvef_percentage' => $record->lvef_percentage,
                'nyha_label' => $record->nyha_class?->label() ?? 'Non renseigné',
                'resting_hr_target_min' => $record->resting_hr_target_min,
                'resting_hr_target_max' => $record->resting_hr_target_max,
                'exercise_hr_max' => $record->exercise_hr_max,
                'medical_history' => $record->medical_history,
                'allergies' => $record->allergies,
                'diagnoses' => $record->diagnoses->map(fn ($d): array => [
                    'id' => $d->id,
                    'title' => $d->title,
                    'description' => $d->description,
                    'diagnosed_at' => $d->diagnosed_at?->format('d/m/Y'),
                ])->all(),
                'treatments' => $record->treatmentRecords->map(fn ($t): array => [
                    'id' => $t->id,
                    'medication_name' => $t->medication_name,
                    'dosage' => $t->dosage,
                    'frequency' => $t->frequency,
                    'instructions' => $t->instructions,
                ])->all(),
            ] : null,
            'documents' => $patient->medicalDocuments->map(fn (MedicalDocument $doc): array => [
                'id' => $doc->id,
                'title' => $doc->title,
                'category_label' => $doc->category?->label() ?? 'Document',
                'document_date' => $doc->document_date?->format('d/m/Y'),
                'download_url' => $doc->getFirstMedia('document')
                    ? URL::temporarySignedRoute('documents.download', now()->addMinutes(15), ['medicalDocument' => $doc->id])
                    : null,
            ])->all(),
            'unreadNotificationsCount' => $user->unreadNotifications()->count(),
        ]);
    }
}
