<?php

namespace App\Models;

use App\Enums\ProgramStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;

class RehabilitationProgram extends Model
{
    use HasFactory, LogsActivity, SoftDeletes;

    protected $fillable = [
        'patient_profile_id',
        'cardiologist_profile_id',
        'title',
        'description',
        'objectives',
        'duration_weeks',
        'sessions_per_week',
        'current_phase_number',
        'starts_at',
        'ends_at',
        'status',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'starts_at' => 'date',
            'ends_at' => 'date',
            'status' => ProgramStatus::class,
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['title', 'status', 'duration_weeks', 'sessions_per_week'])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    public function patientProfile(): BelongsTo
    {
        return $this->belongsTo(PatientProfile::class);
    }

    public function cardiologist(): BelongsTo
    {
        return $this->belongsTo(CardiologistProfile::class, 'cardiologist_profile_id');
    }

    public function phases(): HasMany
    {
        return $this->hasMany(RehabilitationPhase::class)->orderBy('order');
    }

    public function scheduledSessions(): HasMany
    {
        return $this->hasMany(ScheduledSession::class)->orderBy('scheduled_date');
    }
}
