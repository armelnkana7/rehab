<?php

namespace App\Models;

use App\Enums\SymptomSeverity;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SymptomLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_profile_id',
        'symptom_id',
        'daily_health_metric_id',
        'exercise_session_id',
        'severity',
        'occurred_at',
        'notes',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'severity' => SymptomSeverity::class,
            'occurred_at' => 'datetime',
        ];
    }

    public function patientProfile(): BelongsTo
    {
        return $this->belongsTo(PatientProfile::class);
    }

    public function symptom(): BelongsTo
    {
        return $this->belongsTo(Symptom::class);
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
