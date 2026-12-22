<?php

namespace App\Models;

use App\Enums\HeartFailureType;
use App\Enums\NyhaClass;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MedicalRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_profile_id',
        'heart_failure_type',
        'hf_phenotype',
        'hf_etiology',
        'hf_duration_months',
        'lvef_percentage',
        'nt_pro_bnp',
        'creatinine',
        'egfr',
        'hemoglobin',
        'ferritin',
        'potassium',
        'sodium',
        'nyha_class',
        'cardiac_rhythm',
        'implanted_device',
        'prior_decompensations_count',
        'resting_hr_target_min',
        'resting_hr_target_max',
        'exercise_hr_max',
        'medical_history',
        'surgical_history',
        'allergies',
        'risk_factors',
        'updated_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'heart_failure_type' => HeartFailureType::class,
            'nyha_class' => NyhaClass::class,
            'lvef_percentage' => 'decimal:1',
            'medical_history' => 'encrypted',
            'surgical_history' => 'encrypted',
            'allergies' => 'encrypted',
            'risk_factors' => 'encrypted',
            'comorbidities' => 'array',
        ];
    }

    public function patientProfile(): BelongsTo
    {
        return $this->belongsTo(PatientProfile::class);
    }

    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function diagnoses(): HasMany
    {
        return $this->hasMany(Diagnosis::class);
    }

    public function treatmentRecords(): HasMany
    {
        return $this->hasMany(TreatmentRecord::class);
    }
}
