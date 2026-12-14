<?php

namespace App\Http\Controllers\Patient;

use App\Http\Controllers\Controller;
use App\Models\MedicationLog;
use App\Models\TreatmentRecord;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class MedicationLogController extends Controller
{
    public function toggle(Request $request, TreatmentRecord $treatmentRecord): RedirectResponse
    {
        $patient = $request->user()->patientProfile()->with('medicalRecord')->first();

        if (! $patient || $patient->medicalRecord?->id !== $treatmentRecord->medical_record_id) {
            abort(403);
        }

        $date = $request->input('date', now()->toDateString());

        $existing = MedicationLog::query()
            ->where('patient_profile_id', $patient->id)
            ->where('treatment_record_id', $treatmentRecord->id)
            ->whereDate('logged_date', $date)
            ->first();

        if ($existing) {
            $nextTaken = ! $existing->taken;
            $existing->update([
                'taken' => $nextTaken,
                'taken_at' => $nextTaken ? now() : null,
            ]);
        } else {
            MedicationLog::create([
                'patient_profile_id' => $patient->id,
                'treatment_record_id' => $treatmentRecord->id,
                'logged_date' => $date,
                'taken' => true,
                'taken_at' => now(),
            ]);
        }

        return back()->with('success', 'Prise de traitement mise à jour.');
    }
}
