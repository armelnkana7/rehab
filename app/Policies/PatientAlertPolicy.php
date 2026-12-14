<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\PatientAlert;
use App\Models\User;

class PatientAlertPolicy
{
    public function view(User $user, PatientAlert $alert): bool
    {
        if ($user->hasRole(UserRole::Patient->value)) {
            return $user->patientProfile?->id === $alert->patient_profile_id;
        }

        if ($user->hasRole(UserRole::Cardiologist->value)) {
            return $user->cardiologistProfile !== null
                && ($alert->cardiologist_profile_id === $user->cardiologistProfile->id
                    || $alert->patientProfile?->cardiologist_profile_id === $user->cardiologistProfile->id);
        }

        return $user->hasRole(UserRole::Admin->value);
    }

    public function update(User $user, PatientAlert $alert): bool
    {
        return $user->hasRole(UserRole::Cardiologist->value)
            && $user->cardiologistProfile !== null
            && ($alert->cardiologist_profile_id === $user->cardiologistProfile->id
                || $alert->patientProfile?->cardiologist_profile_id === $user->cardiologistProfile->id);
    }
}
