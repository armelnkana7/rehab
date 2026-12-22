<?php

namespace App\Models;

use App\Enums\Gender;
use App\Enums\PatientStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;

class PatientProfile extends Model
{
    use HasFactory, LogsActivity, SoftDeletes;

    protected $fillable = [
        'participant_code',
        'initials_code',
        'study_site',
        'user_id',
        'cardiologist_profile_id',
        'establishment_id',
        'date_of_birth',
        'gender',
        'marital_status',
        'education_level',
        'ethnic_origin',
        'occupation',
        'height_cm',
        'baseline_weight_kg',
        'emergency_contact_name',
        'emergency_contact_phone',
        'address',
        'distance_km',
        'travel_time_minutes',
        'phone_type',
        'internet_access',
        'app_usage_mode',
        'health_coverage',
        'enrollment_date',
        'consent_signed_at',
        'app_training_date',
        'trained_by',
        'status',
        'study_completed_s12',
        'study_exit_date',
        'early_exit',
        'exit_reason',
        'protocol_deviation',
        'protocol_deviation_details',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'enrollment_date' => 'date',
            'gender' => Gender::class,
            'status' => PatientStatus::class,
            'baseline_weight_kg' => 'decimal:2',
        ];
    }

    protected static function booted(): void
    {
        static::created(function (PatientProfile $patient): void {
            if ($patient->participant_code === null) {
                $patient->forceFill([
                    'participant_code' => sprintf('CR-%03d', $patient->id),
                ])->saveQuietly();
            }
        });
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['cardiologist_profile_id', 'establishment_id', 'status'])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function cardiologist(): BelongsTo
    {
        return $this->belongsTo(CardiologistProfile::class, 'cardiologist_profile_id');
    }

    public function establishment(): BelongsTo
    {
        return $this->belongsTo(Establishment::class);
    }

    public function medicalRecord(): HasOne
    {
        return $this->hasOne(MedicalRecord::class);
    }

    public function rehabilitationPrograms(): HasMany
    {
        return $this->hasMany(RehabilitationProgram::class);
    }

    public function scheduledSessions(): HasMany
    {
        return $this->hasMany(ScheduledSession::class);
    }

    public function exerciseSessions(): HasMany
    {
        return $this->hasMany(ExerciseSession::class);
    }

    public function dailyHealthMetrics(): HasMany
    {
        return $this->hasMany(DailyHealthMetric::class);
    }

    public function vitalSigns(): HasMany
    {
        return $this->hasMany(VitalSign::class);
    }

    public function symptomLogs(): HasMany
    {
        return $this->hasMany(SymptomLog::class);
    }

    public function alerts(): HasMany
    {
        return $this->hasMany(PatientAlert::class);
    }

    public function medicalNotes(): HasMany
    {
        return $this->hasMany(MedicalNote::class);
    }

    public function medicalDocuments(): HasMany
    {
        return $this->hasMany(MedicalDocument::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }

    public function medicationLogs(): HasMany
    {
        return $this->hasMany(MedicationLog::class);
    }

    public function clinicalEvaluations(): HasMany
    {
        return $this->hasMany(ClinicalEvaluation::class);
    }

    public function weeklyReviews(): HasMany
    {
        return $this->hasMany(WeeklyReview::class);
    }

    public function acceptabilitySurvey(): HasOne
    {
        return $this->hasOne(AcceptabilitySurvey::class);
    }

    public function adverseEvents(): HasMany
    {
        return $this->hasMany(AdverseEvent::class);
    }

    public function technicalDifficulties(): HasMany
    {
        return $this->hasMany(TechnicalDifficulty::class);
    }
}
