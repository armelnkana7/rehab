<?php

namespace App\Models;

use App\Enums\AlertPriority;
use App\Enums\AlertStatus;
use App\Enums\AlertType;
use App\Enums\OperationalLevel;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;

class PatientAlert extends Model
{
    use HasFactory, LogsActivity;

    protected $fillable = [
        'patient_profile_id',
        'cardiologist_profile_id',
        'triggered_by_type',
        'triggered_by_id',
        'type',
        'priority',
        'operational_level',
        'title',
        'message',
        'status',
        'cardiologist_comment',
        'action_taken',
        'resolved_by',
        'resolved_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => AlertType::class,
            'priority' => AlertPriority::class,
            'operational_level' => OperationalLevel::class,
            'status' => AlertStatus::class,
            'resolved_at' => 'datetime',
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['priority', 'status', 'resolved_by'])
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

    public function resolvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'resolved_by');
    }

    public function triggeredBy(): MorphTo
    {
        return $this->morphTo();
    }
}
