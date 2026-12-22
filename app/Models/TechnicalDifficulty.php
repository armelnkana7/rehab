<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TechnicalDifficulty extends Model
{
    protected $fillable = [
        'patient_profile_id',
        'occurred_at',
        'week_number',
        'description',
        'type',
        'solution',
        'recorded_by',
    ];

    protected function casts(): array
    {
        return [
            'occurred_at' => 'date',
        ];
    }

    public function patientProfile(): BelongsTo
    {
        return $this->belongsTo(PatientProfile::class);
    }
}
