<?php

namespace App\Models;

use App\Enums\ExerciseIntensity;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RehabilitationPhase extends Model
{
    use HasFactory;

    protected $fillable = [
        'rehabilitation_program_id',
        'order',
        'name',
        'description',
        'duration_weeks',
        'target_borg_min',
        'target_borg_max',
        'target_intensity',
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

    public function program(): BelongsTo
    {
        return $this->belongsTo(RehabilitationProgram::class, 'rehabilitation_program_id');
    }

    public function scheduledSessions(): HasMany
    {
        return $this->hasMany(ScheduledSession::class);
    }
}
