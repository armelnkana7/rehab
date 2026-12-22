<?php

namespace App\Http\Controllers\Cardiologist;

use App\Enums\NyhaClass;
use App\Enums\ProgramStatus;
use App\Http\Controllers\Controller;
use App\Models\AdverseEvent;
use App\Models\ClinicalEvaluation;
use App\Models\PatientProfile;
use App\Models\TechnicalDifficulty;
use App\Models\WeeklyReview;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class ProtocolEvaluationController extends Controller
{
    public function storeEvaluation(Request $request, PatientProfile $patient): RedirectResponse
    {
        Gate::authorize('view', $patient);

        $validated = $request->validate([
            'timepoint' => ['required', Rule::in(['S0', 'S2', 'S6', 'S12'])],
            'evaluated_at' => ['required', 'date'],
            'nyha_class' => ['nullable', Rule::in(array_column(NyhaClass::cases(), 'value'))],
            'weight_kg' => ['nullable', 'numeric', 'min:30', 'max:250'],
            'systolic_bp' => ['nullable', 'integer', 'min:60', 'max:260'],
            'diastolic_bp' => ['nullable', 'integer', 'min:35', 'max:160'],
            'heart_rate_bpm' => ['nullable', 'integer', 'min:30', 'max:220'],
            'six_mwt_distance_m' => ['nullable', 'integer', 'min:0', 'max:1500'],
            'kccq_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'borg_score' => ['nullable', 'integer', 'min:6', 'max:20'],
            'phase_decision' => ['nullable', Rule::in(['advance', 'maintain', 'regress', 'suspend'])],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        ClinicalEvaluation::updateOrCreate(
            [
                'patient_profile_id' => $patient->id,
                'timepoint' => $validated['timepoint'],
            ],
            $validated + ['evaluated_by' => $request->user()->id],
        );

        $activeProgram = $patient->rehabilitationPrograms()->where('status', ProgramStatus::Active)->latest()->first();
        if ($activeProgram && ! empty($validated['phase_decision'])) {
            if ($validated['phase_decision'] === 'advance' && $activeProgram->current_phase_number < 3) {
                $activeProgram->increment('current_phase_number');
            } elseif ($validated['phase_decision'] === 'regress' && $activeProgram->current_phase_number > 1) {
                $activeProgram->decrement('current_phase_number');
            } elseif ($validated['phase_decision'] === 'suspend') {
                $activeProgram->update(['status' => ProgramStatus::Paused]);
            }
        }

        return back()->with('success', "Évaluation {$validated['timepoint']} enregistrée.");
    }

    public function storeWeeklyReview(Request $request, PatientProfile $patient): RedirectResponse
    {
        Gate::authorize('view', $patient);

        $validated = $request->validate([
            'week_number' => ['required', 'integer', 'min:1', 'max:12'],
            'reviewed_at' => ['required', 'date'],
            'adherence_percentage' => ['nullable', 'integer', 'min:0', 'max:100'],
            'tolerance_level' => ['required', Rule::in(['green', 'orange', 'red'])],
            'decision' => ['required', Rule::in(['maintain', 'modify', 'in_person_visit', 'suspend'])],
            'clinical_rationale' => ['required', 'string', 'max:2000'],
            'prescription_changes' => ['nullable', 'string', 'max:2000'],
        ]);

        WeeklyReview::create($validated + [
            'patient_profile_id' => $patient->id,
            'reviewed_by' => $request->user()->id,
        ]);

        if ($validated['decision'] === 'suspend') {
            $patient->rehabilitationPrograms()
                ->where('status', ProgramStatus::Active)
                ->update(['status' => ProgramStatus::Paused]);
        }

        return back()->with('success', "Contrôle hebdomadaire S{$validated['week_number']} documenté.");
    }

    public function storeAdverseEvent(Request $request, PatientProfile $patient): RedirectResponse
    {
        Gate::authorize('view', $patient);

        $validated = $request->validate([
            'occurred_at' => ['required', 'date'],
            'description' => ['required', 'string', 'max:2000'],
            'during_session' => ['boolean'],
            'is_serious' => ['boolean'],
            'program_relation' => ['required', 'integer', 'min:1', 'max:5'],
            'action_taken' => ['required', 'string', 'max:120'],
            'outcome' => ['required', 'string', 'max:120'],
        ]);

        AdverseEvent::create($validated + [
            'patient_profile_id' => $patient->id,
            'recorded_by' => $request->user()->id,
        ]);

        return back()->with('success', 'Événement indésirable enregistré.');
    }

    public function storeTechnicalDifficulty(Request $request, PatientProfile $patient): RedirectResponse
    {
        Gate::authorize('view', $patient);

        $validated = $request->validate([
            'occurred_at' => ['required', 'date'],
            'week_number' => ['required', 'integer', 'min:1', 'max:12'],
            'description' => ['required', 'string', 'max:1500'],
            'type' => ['required', Rule::in(['T', 'O', 'P', 'A'])],
            'solution' => ['nullable', 'string', 'max:1000'],
        ]);

        TechnicalDifficulty::create($validated + [
            'patient_profile_id' => $patient->id,
            'recorded_by' => $request->user()->id,
        ]);

        return back()->with('success', 'Difficulté enregistrée.');
    }
}
