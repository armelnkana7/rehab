<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DailyHealthMetric extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_profile_id',
        'recorded_date',
        'weight_kg',
        'fatigue_level',
        'dyspnea_level',
        'edema_present',
        'medication_taken',
        'observations',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'recorded_date' => 'date',
            'weight_kg' => 'decimal:2',
            'edema_present' => 'boolean',
            'medication_taken' => 'boolean',
        ];
    }

    public function patientProfile(): BelongsTo
    {
        return $this->belongsTo(PatientProfile::class);
    }

    public function vitalSigns(): HasMany
    {
        return $this->hasMany(VitalSign::class);
    }

    public function symptomLogs(): HasMany
    {
        return $this->hasMany(SymptomLog::class);
    }
}
