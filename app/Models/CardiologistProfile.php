<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CardiologistProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'establishment_id',
        'rpps_number',
        'specialty',
        'title',
        'bio',
        'max_patients',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function establishment(): BelongsTo
    {
        return $this->belongsTo(Establishment::class);
    }

    public function patients(): HasMany
    {
        return $this->hasMany(PatientProfile::class);
    }

    public function rehabilitationPrograms(): HasMany
    {
        return $this->hasMany(RehabilitationProgram::class);
    }

    public function alerts(): HasMany
    {
        return $this->hasMany(PatientAlert::class);
    }
}
