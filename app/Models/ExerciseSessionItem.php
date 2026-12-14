<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExerciseSessionItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'exercise_session_id',
        'exercise_id',
        'actual_duration_seconds',
        'completed_sets',
        'completed_reps',
        'is_completed',
        'notes',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_completed' => 'boolean',
        ];
    }

    public function exerciseSession(): BelongsTo
    {
        return $this->belongsTo(ExerciseSession::class);
    }

    public function exercise(): BelongsTo
    {
        return $this->belongsTo(Exercise::class);
    }
}
