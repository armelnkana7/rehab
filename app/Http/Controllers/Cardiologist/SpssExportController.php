<?php

namespace App\Http\Controllers\Cardiologist;

use App\Enums\SessionStatus;
use App\Http\Controllers\Controller;
use App\Models\PatientProfile;
use App\Services\AdherenceCalculatorService;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SpssExportController extends Controller
{
    public function __construct(public AdherenceCalculatorService $adherenceService) {}

    public function export(Request $request): StreamedResponse
    {
        $user = $request->user();
        $cardiologist = $user->cardiologistProfile;

        if (! $cardiologist) {
            abort(403);
        }

        $patients = PatientProfile::query()
            ->where('cardiologist_profile_id', $cardiologist->id)
            ->with([
                'medicalRecord',
                'clinicalEvaluations',
                'scheduledSessions',
                'exerciseSessions',
                'alerts',
                'acceptabilitySurvey',
            ])
            ->orderBy('id')
            ->get();

        $filename = 'cardio_rehab_spss_'.now()->format('Ymd_His').'.csv';

        return response()->streamDownload(function () use ($patients): void {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            // BOM UTF-8 pour ouverture directe dans SPSS / Excel
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'participant_code',
                'age',
                'gender',
                'marital_status',
                'education_level',
                'occupation',
                'hf_type',
                'hf_etiology',
                'hf_duration_months',
                'lvef_pct',
                'nt_pro_bnp',
                'nyha_baseline',
                'adherence_pct',
                'sessions_prescribed',
                'sessions_completed',
                'avg_borg',
                'alerts_total',
                's0_tm6_m',
                's0_kccq',
                's2_tm6_m',
                's6_tm6_m',
                's6_kccq',
                's12_tm6_m',
                's12_kccq',
                'acceptability_satisfaction',
                'acceptability_ease_of_use',
                'would_continue',
            ], ';');

            foreach ($patients as $patient) {
                $evals = $patient->clinicalEvaluations->keyBy('timepoint');
                $completed = $patient->exerciseSessions->where('status', SessionStatus::Completed);
                $avgBorg = $completed->whereNotNull('borg_score')->avg('borg_score');
                $survey = $patient->acceptabilitySurvey;

                fputcsv($handle, [
                    $patient->participant_code ?? sprintf('CR-%03d', $patient->id),
                    $patient->date_of_birth?->age,
                    $patient->gender?->value,
                    $patient->marital_status,
                    $patient->education_level,
                    $patient->occupation,
                    $patient->medicalRecord?->heart_failure_type?->value,
                    $patient->medicalRecord?->hf_etiology,
                    $patient->medicalRecord?->hf_duration_months,
                    $patient->medicalRecord?->lvef_percentage,
                    $patient->medicalRecord?->nt_pro_bnp,
                    $patient->medicalRecord?->nyha_class?->value,
                    $this->adherenceService->forPatient($patient),
                    $patient->scheduledSessions->count(),
                    $completed->count(),
                    $avgBorg !== null ? round((float) $avgBorg, 1) : null,
                    $patient->alerts->count(),
                    $evals->get('S0')?->six_mwt_distance_m,
                    $evals->get('S0')?->kccq_score,
                    $evals->get('S2')?->six_mwt_distance_m,
                    $evals->get('S6')?->six_mwt_distance_m,
                    $evals->get('S6')?->kccq_score,
                    $evals->get('S12')?->six_mwt_distance_m,
                    $evals->get('S12')?->kccq_score,
                    $survey?->overall_satisfaction,
                    $survey?->ease_of_use,
                    $survey ? ($survey->would_continue ? 1 : 0) : null,
                ], ';');
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
