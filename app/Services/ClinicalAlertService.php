<?php

namespace App\Services;

use App\Enums\AlertPriority;
use App\Enums\AlertStatus;
use App\Enums\AlertType;
use App\Enums\OperationalLevel;
use App\Models\DailyHealthMetric;
use App\Models\ExerciseSession;
use App\Models\PatientAlert;
use App\Models\PatientProfile;
use App\Models\PlatformSetting;
use App\Models\SymptomLog;
use App\Models\VitalSign;
use App\Notifications\ClinicalAlertNotification;
use Illuminate\Database\Eloquent\Model;

class ClinicalAlertService
{
    /**
     * @return array<int, PatientAlert>
     */
    public function evaluateDailyMetric(DailyHealthMetric $metric, ?VitalSign $vitalSign = null): array
    {
        $patient = $metric->patientProfile()->with(['user', 'cardiologist.user'])->first();

        if (! $patient) {
            return [];
        }

        $createdAlerts = [];

        // 1. Prise de poids rapide sur 48-72h
        if ($metric->weight_kg !== null) {
            $weightThreshold = (float) PlatformSetting::getValue('alert.weight_gain_kg_48h', 2.0);
            $previousMetric = DailyHealthMetric::query()
                ->where('patient_profile_id', $patient->id)
                ->whereDate('recorded_date', '>=', $metric->recorded_date->copy()->subDays(3)->toDateString())
                ->whereDate('recorded_date', '<', $metric->recorded_date->toDateString())
                ->whereNotNull('weight_kg')
                ->orderBy('recorded_date')
                ->first();

            if ($previousMetric !== null) {
                $gain = round((float) $metric->weight_kg - (float) $previousMetric->weight_kg, 2);
                if ($gain >= $weightThreshold) {
                    $createdAlerts[] = $this->triggerAlert(
                        patient: $patient,
                        triggeredBy: $metric,
                        type: AlertType::WeightGain,
                        priority: AlertPriority::High,
                        title: 'Prise de poids rapide détectée',
                        message: "Prise de poids de +{$gain} kg en moins de 72h ({$previousMetric->weight_kg} kg → {$metric->weight_kg} kg). Risque de rétention hydrosodée.",
                    );
                }
            }
        }

        // 2. Constantes vitales (Tension & Fréquence cardiaque)
        if ($vitalSign !== null) {
            $sysMax = (int) PlatformSetting::getValue('alert.systolic_bp_max', 160);
            $sysMin = (int) PlatformSetting::getValue('alert.systolic_bp_min', 90);
            $hrMax = (int) PlatformSetting::getValue('alert.resting_hr_max', 110);
            $hrMin = (int) PlatformSetting::getValue('alert.resting_hr_min', 45);

            if ($vitalSign->systolic_bp !== null && ($vitalSign->systolic_bp >= $sysMax || $vitalSign->systolic_bp < $sysMin)) {
                $isCritical = $vitalSign->systolic_bp >= 180 || $vitalSign->systolic_bp < 85;
                $createdAlerts[] = $this->triggerAlert(
                    patient: $patient,
                    triggeredBy: $vitalSign,
                    type: AlertType::BloodPressure,
                    priority: $isCritical ? AlertPriority::Critical : AlertPriority::High,
                    title: 'Pression artérielle hors zone cible',
                    message: "Tension mesurée à {$vitalSign->systolic_bp}/{$vitalSign->diastolic_bp} mmHg (seuils : {$sysMin}–{$sysMax} mmHg).",
                );
            }

            if ($vitalSign->heart_rate_bpm !== null && ($vitalSign->heart_rate_bpm > $hrMax || $vitalSign->heart_rate_bpm < $hrMin)) {
                $createdAlerts[] = $this->triggerAlert(
                    patient: $patient,
                    triggeredBy: $vitalSign,
                    type: AlertType::HeartRate,
                    priority: AlertPriority::High,
                    title: 'Fréquence cardiaque anormale au repos',
                    message: "Fréquence cardiaque mesurée à {$vitalSign->heart_rate_bpm} bpm (seuils : {$hrMin}–{$hrMax} bpm).",
                );
            }
        }

        return $createdAlerts;
    }

    public function evaluateSymptomLog(SymptomLog $symptomLog): ?PatientAlert
    {
        $symptomLog->loadMissing(['symptom', 'patientProfile.user', 'patientProfile.cardiologist.user']);
        $symptom = $symptomLog->symptom;
        $patient = $symptomLog->patientProfile;

        if (! $symptom || ! $patient) {
            return null;
        }

        if ($symptom->is_critical_by_default || $symptomLog->severity?->value === 'severe') {
            return $this->triggerAlert(
                patient: $patient,
                triggeredBy: $symptomLog,
                type: AlertType::CriticalSymptom,
                priority: $symptom->is_critical_by_default ? AlertPriority::Critical : AlertPriority::High,
                title: "Symptôme signalé : {$symptom->name}",
                message: "Le patient a déclaré « {$symptom->name} » (sévérité : {$symptomLog->severity?->label()}).".($symptomLog->notes ? " Note : {$symptomLog->notes}" : ''),
            );
        }

        return null;
    }

    public function evaluateExerciseSession(ExerciseSession $session): ?PatientAlert
    {
        $patient = $session->patientProfile()->with(['user', 'cardiologist.user'])->first();

        if (! $patient) {
            return null;
        }

        $borgMax = (int) PlatformSetting::getValue('alert.borg_max', 17);

        if (($session->borg_score !== null && $session->borg_score >= $borgMax) || $session->perceived_difficulty === 'severe') {
            return $this->triggerAlert(
                patient: $patient,
                triggeredBy: $session,
                type: AlertType::HighBorg,
                priority: AlertPriority::High,
                title: 'Effort excessif ou difficulté importante en séance',
                message: "Séance terminée avec un score de Borg de {$session->borg_score}/20.".($session->difficulties_notes ? " Difficultés : {$session->difficulties_notes}" : ''),
            );
        }

        return null;
    }

    private function triggerAlert(
        PatientProfile $patient,
        Model $triggeredBy,
        AlertType $type,
        AlertPriority $priority,
        string $title,
        string $message,
    ): PatientAlert {
        $operationalLevel = $priority === AlertPriority::Critical
            ? OperationalLevel::Red
            : OperationalLevel::Orange;

        $alert = PatientAlert::create([
            'patient_profile_id' => $patient->id,
            'cardiologist_profile_id' => $patient->cardiologist_profile_id,
            'triggered_by_type' => $triggeredBy->getMorphClass(),
            'triggered_by_id' => $triggeredBy->getKey(),
            'type' => $type,
            'priority' => $priority,
            'operational_level' => $operationalLevel,
            'title' => $title,
            'message' => $message,
            'status' => AlertStatus::Open,
        ]);

        if ($patient->cardiologist?->user) {
            $patient->cardiologist->user->notify(new ClinicalAlertNotification($alert, $patient));
        }

        if ($patient->user) {
            $patient->user->notify(new ClinicalAlertNotification($alert, $patient, forPatient: true));
        }

        return $alert;
    }
}
