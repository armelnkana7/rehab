<?php

namespace App\Models;

use App\Enums\MedicalNoteCategory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class MedicalNote extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'patient_profile_id',
        'author_id',
        'title',
        'content',
        'category',
        'is_visible_to_patient',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'category' => MedicalNoteCategory::class,
            'content' => 'encrypted',
            'is_visible_to_patient' => 'boolean',
        ];
    }

    public function patientProfile(): BelongsTo
    {
        return $this->belongsTo(PatientProfile::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}
