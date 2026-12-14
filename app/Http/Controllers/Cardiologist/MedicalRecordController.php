<?php

namespace App\Http\Controllers\Cardiologist;

use App\Enums\HeartFailureType;
use App\Enums\NyhaClass;
use App\Http\Controllers\Controller;
use App\Models\Diagnosis;
use App\Models\MedicalRecord;
use App\Models\PatientProfile;
use App\Models\TreatmentRecord;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class MedicalRecordController extends Controller
{
    public function update(Request $request, PatientProfile $patient): RedirectResponse
    {
        $record = $patient->medicalRecord ?? MedicalRecord::create(['patient_profile_id' => $patient->id]);
        Gate::authorize('update', $record);

        $validated = $request->validate([
            'heart_failure_type' => ['nullable', Rule::in(array_column(HeartFailureType::cases(), 'value'))],
            'lvef_percentage' => ['nullable', 'numeric', 'min:5', 'max:85'],
            'nyha_class' => ['nullable', Rule::in(array_column(NyhaClass::cases(), 'value'))],
            'resting_hr_target_min' => ['nullable', 'integer', 'min:35', 'max:120'],
            'resting_hr_target_max' => ['nullable', 'integer', 'min:45', 'max:140'],
            'exercise_hr_max' => ['nullable', 'integer', 'min:60', 'max:200'],
            'medical_history' => ['nullable', 'string', 'max:3000'],
            'surgical_history' => ['nullable', 'string', 'max:3000'],
            'allergies' => ['nullable', 'string', 'max:2000'],
            'risk_factors' => ['nullable', 'string', 'max:2000'],
        ]);

        $record->update($validated + ['updated_by' => $request->user()->id]);

        return back()->with('success', 'Le dossier médical a été mis à jour.');
    }

    public function storeDiagnosis(Request $request, PatientProfile $patient): RedirectResponse
    {
        $record = $patient->medicalRecord ?? MedicalRecord::create(['patient_profile_id' => $patient->id]);
        Gate::authorize('update', $record);

        $validated = $request->validate([
            'icd10_code' => ['nullable', 'string', 'max:20'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1500'],
            'diagnosed_at' => ['nullable', 'date'],
            'is_primary' => ['boolean'],
        ]);

        Diagnosis::create($validated + [
            'medical_record_id' => $record->id,
            'recorded_by' => $request->user()->id,
        ]);

        return back()->with('success', 'Diagnostic ajouté au dossier.');
    }

    public function storeTreatment(Request $request, PatientProfile $patient): RedirectResponse
    {
        $record = $patient->medicalRecord ?? MedicalRecord::create(['patient_profile_id' => $patient->id]);
        Gate::authorize('update', $record);

        $validated = $request->validate([
            'medication_name' => ['required', 'string', 'max:255'],
            'dosage' => ['required', 'string', 'max:100'],
            'frequency' => ['required', 'string', 'max:120'],
            'instructions' => ['nullable', 'string', 'max:1000'],
            'started_at' => ['nullable', 'date'],
        ]);

        TreatmentRecord::create($validated + [
            'medical_record_id' => $record->id,
            'is_active' => true,
            'prescribed_by' => $request->user()->id,
        ]);

        return back()->with('success', 'Traitement ajouté au dossier.');
    }
}
