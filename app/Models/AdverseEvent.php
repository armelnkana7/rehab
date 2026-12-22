<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AdverseEvent extends Model
{
    protected $fillable = [
        'patient_profile_id',
        'occurred_at',
        'description',
        'during_session',
        'is_serious',
        'program_relation',
        'action_taken',
        'outcome',
        'recorded_by',
    ];

    protected function casts(): array
    {
        return [
            'occurred_at' => 'date',
            'during_session' => 'boolean',
            'is_serious' => 'boolean',
        ];
    }

    public function patientProfile(): BelongsTo
    {
        return $this->belongsTo(PatientProfile::class);
    }
}
