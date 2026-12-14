<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\MedicalRecord;
use App\Models\User;

class MedicalRecordPolicy
{
    public function view(User $user, MedicalRecord $medicalRecord): bool
    {
        if ($user->hasRole(UserRole::Patient->value)) {
            return $user->patientProfile?->id === $medicalRecord->patient_profile_id;
        }

        if ($user->hasRole(UserRole::Cardiologist->value)) {
            return $user->cardiologistProfile !== null
                && $medicalRecord->patientProfile?->cardiologist_profile_id === $user->cardiologistProfile->id;
        }

        return $user->hasRole(UserRole::Admin->value);
    }

    public function update(User $user, MedicalRecord $medicalRecord): bool
    {
        if ($user->hasRole(UserRole::Cardiologist->value)) {
            return $user->cardiologistProfile !== null
                && $medicalRecord->patientProfile?->cardiologist_profile_id === $user->cardiologistProfile->id;
        }

        return false;
    }
}
