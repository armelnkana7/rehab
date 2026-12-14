<?php

namespace App\Http\Controllers\Patient;

use App\Enums\SymptomSeverity;
use App\Enums\VitalSignContext;
use App\Http\Controllers\Controller;
use App\Models\DailyHealthMetric;
use App\Models\MedicationLog;
use App\Models\Symptom;
use App\Models\SymptomLog;
use App\Models\VitalSign;
use App\Services\ClinicalAlertService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DailyTrackingController extends Controller
{
    public function __construct(public ClinicalAlertService $alertService) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $patient = $user->patientProfile;

        if (! $patient) {
            abort(403);
        }

        $recentMetrics = $patient->dailyHealthMetrics()
            ->with(['vitalSigns', 'symptomLogs.symptom'])
            ->latest('recorded_date')
            ->limit(14)
            ->get()
            ->map(function (DailyHealthMetric $metric): array {
                $vital = $metric->vitalSigns->first();

                return [
                    'id' => $metric->id,
                    'recorded_date' => $metric->recorded_date->format('d/m/Y'),
                    'weight_kg' => $metric->weight_kg,
                    'fatigue_level' => $metric->fatigue_level,
                    'dyspnea_level' => $metric->dyspnea_level,
                    'edema_present' => $metric->edema_present,
                    'medication_taken' => $metric->medication_taken,
                    'observations' => $metric->observations,
                    'heart_rate_bpm' => $vital?->heart_rate_bpm,
                    'systolic_bp' => $vital?->systolic_bp,
                    'diastolic_bp' => $vital?->diastolic_bp,
                    'symptoms' => $metric->symptomLogs->map(fn ($l): string => $l->symptom?->name ?? 'Symptôme')->all(),
                ];
            })
            ->all();

        $todayDate = now()->toDateString();
        $patient->loadMissing('medicalRecord.treatmentRecords');
        $todayLogs = MedicationLog::query()
            ->where('patient_profile_id', $patient->id)
            ->whereDate('logged_date', $todayDate)
            ->get()
            ->keyBy('treatment_record_id');

        $medications = ($patient->medicalRecord?->treatmentRecords ?? collect())
            ->where('is_active', true)
            ->values()
            ->map(fn ($t): array => [
                'id' => $t->id,
                'medication_name' => $t->medication_name,
                'dosage' => $t->dosage,
                'frequency' => $t->frequency,
                'taken_today' => (bool) ($todayLogs->get($t->id)?->taken ?? false),
            ])
            ->all();

        return Inertia::render('Patient/DailyTracking/Index', [
            'todayDate' => $todayDate,
            'medications' => $medications,
            'symptoms' => Symptom::query()
                ->where('is_active', true)
                ->orderByDesc('is_critical_by_default')
                ->orderBy('name')
                ->get(['id', 'name', 'is_critical_by_default']),
            'recentMetrics' => $recentMetrics,
            'unreadNotificationsCount' => $user->unreadNotifications()->count(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $patient = $request->user()->patientProfile;

        if (! $patient) {
            abort(403);
        }

        $validated = $request->validate([
            'recorded_date' => ['required', 'date'],
            'weight_kg' => ['nullable', 'numeric', 'min:30', 'max:250'],
            'heart_rate_bpm' => ['nullable', 'integer', 'min:30', 'max:220'],
            'systolic_bp' => ['nullable', 'integer', 'min:60', 'max:260'],
            'diastolic_bp' => ['nullable', 'integer', 'min:35', 'max:160'],
            'oxygen_saturation' => ['nullable', 'integer', 'min:70', 'max:100'],
            'fatigue_level' => ['required', 'integer', 'min:0', 'max:10'],
            'dyspnea_level' => ['required', 'integer', 'min:0', 'max:10'],
            'edema_present' => ['boolean'],
            'medication_taken' => ['boolean'],
            'observations' => ['nullable', 'string', 'max:1500'],
            'symptom_ids' => ['nullable', 'array'],
            'symptom_ids.*' => ['integer', 'exists:symptoms,id'],
            'symptom_severity' => ['nullable', Rule::in(array_column(SymptomSeverity::cases(), 'value'))],
        ]);

        [$metric, $vitalSign, $symptomLogs] = DB::transaction(function () use ($patient, $validated): array {
            $metric = DailyHealthMetric::updateOrCreate(
                [
                    'patient_profile_id' => $patient->id,
                    'recorded_date' => $validated['recorded_date'],
                ],
                [
                    'weight_kg' => $validated['weight_kg'] ?? null,
                    'fatigue_level' => $validated['fatigue_level'],
                    'dyspnea_level' => $validated['dyspnea_level'],
                    'edema_present' => $validated['edema_present'] ?? false,
                    'medication_taken' => $validated['medication_taken'] ?? true,
                    'observations' => $validated['observations'] ?? null,
                ],
            );

            $vitalSign = null;
            if (
                ! empty($validated['heart_rate_bpm'])
                || ! empty($validated['systolic_bp'])
                || ! empty($validated['oxygen_saturation'])
            ) {
                $vitalSign = VitalSign::create([
                    'patient_profile_id' => $patient->id,
                    'daily_health_metric_id' => $metric->id,
                    'recorded_at' => now(),
                    'heart_rate_bpm' => $validated['heart_rate_bpm'] ?? null,
                    'systolic_bp' => $validated['systolic_bp'] ?? null,
                    'diastolic_bp' => $validated['diastolic_bp'] ?? null,
                    'oxygen_saturation' => $validated['oxygen_saturation'] ?? null,
                    'context' => VitalSignContext::Resting,
                ]);
            }

            $createdLogs = [];
            foreach ($validated['symptom_ids'] ?? [] as $symptomId) {
                $createdLogs[] = SymptomLog::create([
                    'patient_profile_id' => $patient->id,
                    'symptom_id' => $symptomId,
                    'daily_health_metric_id' => $metric->id,
                    'severity' => $validated['symptom_severity'] ?? SymptomSeverity::Moderate->value,
                    'occurred_at' => now(),
                    'notes' => $validated['observations'] ?? null,
                ]);
            }

            return [$metric, $vitalSign, $createdLogs];
        });

        $alerts = $this->alertService->evaluateDailyMetric($metric, $vitalSign);
        foreach ($symptomLogs as $log) {
            $symptomAlert = $this->alertService->evaluateSymptomLog($log);
            if ($symptomAlert !== null) {
                $alerts[] = $symptomAlert;
            }
        }

        if (count($alerts) > 0) {
            return back()->with(
                'warning',
                'Vos mesures ont été enregistrées. Une alerte a été transmise automatiquement à votre cardiologue.',
            );
        }

        return back()->with('success', 'Votre suivi quotidien a bien été enregistré.');
    }
}
