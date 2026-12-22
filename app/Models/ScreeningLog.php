<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ScreeningLog extends Model
{
    protected $fillable = [
        'site',
        'screening_number',
        'screened_at',
        'is_eligible',
        'is_solicited',
        'is_accepted',
        'patient_profile_id',
        'non_inclusion_reason',
        'observations',
        'recorded_by',
    ];

    protected function casts(): array
    {
        return [
            'screened_at' => 'date',
            'is_eligible' => 'boolean',
            'is_solicited' => 'boolean',
            'is_accepted' => 'boolean',
        ];
    }

    public function patientProfile(): BelongsTo
    {
        return $this->belongsTo(PatientProfile::class);
    }
}
