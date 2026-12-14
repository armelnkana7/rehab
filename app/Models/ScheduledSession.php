<?php

namespace App\Models;

use App\Enums\ExerciseIntensity;
use App\Enums\SessionStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class ScheduledSession extends Model
{
    use HasFactory;

    protected $fillable = [
        'rehabilitation_program_id',
        'rehabilitation_phase_id',
        'patient_profile_id',
        'title',
        'scheduled_date',
        'scheduled_time',
        'estimated_duration_minutes',
        'target_intensity',
        'instructions',
        'status',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'scheduled_date' => 'date',
            'target_intensity' => ExerciseIntensity::class,
            'status' => SessionStatus::class,
        ];
    }

    public function program(): BelongsTo
    {
        return $this->belongsTo(RehabilitationProgram::class, 'rehabilitation_program_id');
    }

    public function phase(): BelongsTo
    {
        return $this->belongsTo(RehabilitationPhase::class, 'rehabilitation_phase_id');
    }

    public function patientProfile(): BelongsTo
    {
        return $this->belongsTo(PatientProfile::class);
    }

    public function exercises(): HasMany
    {
        return $this->hasMany(ScheduledSessionExercise::class)->orderBy('order');
    }

    public function exerciseSession(): HasOne
    {
        return $this->hasOne(ExerciseSession::class);
    }
}
