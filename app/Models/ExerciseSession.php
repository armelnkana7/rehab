<?php

namespace App\Models;

use App\Enums\OperationalLevel;
use App\Enums\SessionStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ExerciseSession extends Model
{
    use HasFactory;

    protected $fillable = [
        'scheduled_session_id',
        'patient_profile_id',
        'started_at',
        'completed_at',
        'actual_duration_seconds',
        'borg_score',
        'perceived_difficulty',
        'operational_level',
        'difficulties_notes',
        'patient_notes',
        'pre_session_hr',
        'post_session_hr',
        'post_session_systolic_bp',
        'post_session_diastolic_bp',
        'status',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
            'operational_level' => OperationalLevel::class,
            'status' => SessionStatus::class,
        ];
    }

    public function scheduledSession(): BelongsTo
    {
        return $this->belongsTo(ScheduledSession::class);
    }

    public function patientProfile(): BelongsTo
    {
        return $this->belongsTo(PatientProfile::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(ExerciseSessionItem::class);
    }
}
