<?php

namespace App\Models;

use App\Enums\ExerciseIntensity;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

class Exercise extends Model implements HasMedia
{
    use HasFactory, InteractsWithMedia;

    protected $fillable = [
        'exercise_type_id',
        'name',
        'slug',
        'description',
        'objective',
        'indications',
        'instructions',
        'safety_precautions',
        'equipment_needed',
        'progression_notes',
        'default_duration_minutes',
        'default_intensity',
        'illustration_url',
        'video_url',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'default_intensity' => ExerciseIntensity::class,
            'is_active' => 'boolean',
        ];
    }

    public function exerciseType(): BelongsTo
    {
        return $this->belongsTo(ExerciseType::class);
    }

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('illustrations')->useDisk('public')->singleFile();
    }
}
