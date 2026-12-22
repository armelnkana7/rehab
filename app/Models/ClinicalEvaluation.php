<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClinicalEvaluation extends Model
{
    protected $fillable = [
        'patient_profile_id',
        'timepoint',
        'evaluated_at',
        'nyha_class',
        'weight_kg',
        'systolic_bp',
        'diastolic_bp',
        'heart_rate_bpm',
        'six_mwt_distance_m',
        'track_length_m',
        'evaluator_initials',
        'bp_before',
        'bp_after',
        'hr_before',
        'hr_after',
        'spo2_before',
        'spo2_after',
        'borg_dyspnea_before',
        'borg_dyspnea_after',
        'borg_fatigue_before',
        'borg_fatigue_after',
        'stops_count',
        'stops_duration_s',
        'test_interrupted',
        'interruption_reason',
        'kccq_score',
        'kccq_physical',
        'kccq_symptoms',
        'kccq_qol',
        'kccq_social',
        'kccq_completed',
        'borg_score',
        'phase_decision',
        'notes',
        'evaluated_by',
    ];

    protected function casts(): array
    {
        return [
            'evaluated_at' => 'date',
            'weight_kg' => 'decimal:2',
            'kccq_score' => 'decimal:2',
        ];
    }

    public function patientProfile(): BelongsTo
    {
        return $this->belongsTo(PatientProfile::class);
    }

    public function evaluator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'evaluated_by');
    }
}
