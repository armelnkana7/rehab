<?php

namespace App\Models;

use App\Enums\ExerciseIntensity;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ScheduledSessionExercise extends Model
{
    use HasFactory;

    protected $fillable = [
        'scheduled_session_id',
        'exercise_id',
        'order',
        'prescribed_duration_seconds',
        'prescribed_sets',
        'prescribed_reps',
        'target_intensity',
        'notes',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'target_intensity' => ExerciseIntensity::class,
        ];
    }

    public function scheduledSession(): BelongsTo
    {
        return $this->belongsTo(ScheduledSession::class);
    }

    public function exercise(): BelongsTo
    {
        return $this->belongsTo(Exercise::class);
    }
}
