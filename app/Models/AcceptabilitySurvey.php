<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AcceptabilitySurvey extends Model
{
    protected $fillable = [
        'patient_profile_id',
        'ease_of_use',
        'clarity_of_instructions',
        'exercise_accessibility',
        'overall_satisfaction',
        'perceived_usefulness',
        'would_continue',
        'technical_difficulties',
        'comments',
        'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'would_continue' => 'boolean',
            'submitted_at' => 'datetime',
        ];
    }

    public function patientProfile(): BelongsTo
    {
        return $this->belongsTo(PatientProfile::class);
    }
}
