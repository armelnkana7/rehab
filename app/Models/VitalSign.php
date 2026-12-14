<?php

namespace App\Models;

use App\Enums\VitalSignContext;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VitalSign extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_profile_id',
        'daily_health_metric_id',
        'exercise_session_id',
        'recorded_at',
        'heart_rate_bpm',
        'systolic_bp',
        'diastolic_bp',
        'oxygen_saturation',
        'context',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'recorded_at' => 'datetime',
            'context' => VitalSignContext::class,
        ];
    }

    public function patientProfile(): BelongsTo
    {
        return $this->belongsTo(PatientProfile::class);
    }

    public function dailyHealthMetric(): BelongsTo
    {
        return $this->belongsTo(DailyHealthMetric::class);
    }

    public function exerciseSession(): BelongsTo
    {
        return $this->belongsTo(ExerciseSession::class);
    }
}
