<?php

namespace App\Http\Controllers\Cardiologist;

use App\Http\Controllers\Controller;
use App\Models\PatientProfile;
use App\Services\AdherenceCalculatorService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function __construct(public AdherenceCalculatorService $adherenceService) {}

    public function downloadPdf(Request $request, PatientProfile $patient): HttpResponse
    {
        Gate::authorize('view', $patient);

        $data = $this->buildReportData($request, $patient);
        $code = $patient->participant_code ?? "CR-{$patient->id}";

        return Pdf::loadView('pdf.patient-report', $data)
            ->setPaper('a4')
            ->download("cardio-rehab-{$code}.pdf");
    }

    public function show(Request $request, PatientProfile $patient): Response
    {
        Gate::authorize('view', $patient);

        return Inertia::render('Cardiologist/Patients/Report', $this->buildReportData($request, $patient));
    }

    /**
     * @return array<string, mixed>
     */
    private function buildReportData(Request $request, PatientProfile $patient): array
    {

        $since = now()->subDays(30);

        $patient->load([
            'user:id,name,email,phone',
            'establishment:id,name,city,phone',
            'cardiologist.user:id,name',
            'medicalRecord.diagnoses',
            'medicalRecord.treatmentRecords' => fn ($q) => $q->where('is_active', true),
            'dailyHealthMetrics' => fn ($q) => $q->whereDate('recorded_date', '>=', $since->toDateString())->orderByDesc('recorded_date'),
            'vitalSigns' => fn ($q) => $q->where('recorded_at', '>=', $since)->orderByDesc('recorded_at'),
            'exerciseSessions' => fn ($q) => $q->where('started_at', '>=', $since)->orderByDesc('started_at'),
            'alerts' => fn ($q) => $q->where('created_at', '>=', $since)->latest(),
        ]);

        $sessions = $patient->exerciseSessions;
        $vitals = $patient->vitalSigns;
        $metrics = $patient->dailyHealthMetrics;

        return [
            'generatedAt' => now()->format('d/m/Y à H:i'),
            'periodLabel' => $since->format('d/m/Y').' — '.now()->format('d/m/Y'),
            'patient' => [
                'id' => $patient->id,
                'participant_code' => $patient->participant_code ?? sprintf('CR-%03d', $patient->id),
                'name' => $patient->user?->name ?? '—',
                'age' => $patient->date_of_birth?->age,
                'date_of_birth' => $patient->date_of_birth?->format('d/m/Y'),
                'phone' => $patient->user?->phone,
                'baseline_weight_kg' => $patient->baseline_weight_kg,
                'establishment_name' => $patient->establishment?->name ?? 'Cardio Rehab',
                'cardiologist_name' => $patient->cardiologist?->user?->name ?? $request->user()->name,
            ],
            'clinical' => [
                'heart_failure_label' => $patient->medicalRecord?->heart_failure_type?->label() ?? 'Non renseigné',
                'lvef_percentage' => $patient->medicalRecord?->lvef_percentage,
                'nyha_label' => $patient->medicalRecord?->nyha_class?->label() ?? 'Non renseigné',
                'medical_history' => $patient->medicalRecord?->medical_history,
                'allergies' => $patient->medicalRecord?->allergies,
                'treatments' => ($patient->medicalRecord?->treatmentRecords ?? collect())->map(fn ($t): array => [
                    'name' => $t->medication_name,
                    'dosage' => $t->dosage,
                    'frequency' => $t->frequency,
                ])->values()->all(),
            ],
            'summary' => [
                'adherence' => $this->adherenceService->forPatient($patient),
                'sessions_count' => $sessions->count(),
                'total_minutes' => (int) round($sessions->sum('actual_duration_seconds') / 60),
                'avg_borg' => $sessions->whereNotNull('borg_score')->avg('borg_score')
                    ? round((float) $sessions->whereNotNull('borg_score')->avg('borg_score'), 1)
                    : null,
                'latest_weight' => $metrics->first()?->weight_kg,
                'avg_hr' => $vitals->whereNotNull('heart_rate_bpm')->avg('heart_rate_bpm')
                    ? (int) round((float) $vitals->whereNotNull('heart_rate_bpm')->avg('heart_rate_bpm'))
                    : null,
                'avg_systolic' => $vitals->whereNotNull('systolic_bp')->avg('systolic_bp')
                    ? (int) round((float) $vitals->whereNotNull('systolic_bp')->avg('systolic_bp'))
                    : null,
                'avg_diastolic' => $vitals->whereNotNull('diastolic_bp')->avg('diastolic_bp')
                    ? (int) round((float) $vitals->whereNotNull('diastolic_bp')->avg('diastolic_bp'))
                    : null,
            ],
            'alerts' => $patient->alerts->map(fn ($a): array => [
                'id' => $a->id,
                'title' => $a->title,
                'priority_label' => $a->priority?->label() ?? 'Modérée',
                'status_label' => $a->status?->label() ?? 'Ouverte',
                'action_taken' => $a->action_taken,
                'created_at' => $a->created_at?->format('d/m/Y'),
            ])->all(),
        ];
    }
}
