<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\MedicalDocument;
use App\Models\User;

class MedicalDocumentPolicy
{
    public function view(User $user, MedicalDocument $document): bool
    {
        if ($user->hasRole(UserRole::Patient->value)) {
            return $document->is_visible_to_patient
                && $user->patientProfile?->id === $document->patient_profile_id;
        }

        if ($user->hasRole(UserRole::Cardiologist->value)) {
            return $user->cardiologistProfile !== null
                && $document->patientProfile?->cardiologist_profile_id === $user->cardiologistProfile->id;
        }

        return $user->hasRole(UserRole::Admin->value);
    }

    public function delete(User $user, MedicalDocument $document): bool
    {
        if ($user->hasRole(UserRole::Cardiologist->value)) {
            return $user->cardiologistProfile !== null
                && $document->patientProfile?->cardiologist_profile_id === $user->cardiologistProfile->id;
        }

        return $user->hasRole(UserRole::Admin->value);
    }
}
