<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\PatientProfile;
use App\Models\User;

class PatientProfilePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole([UserRole::Admin->value, UserRole::Cardiologist->value])
            || $user->can('patients.view_assigned')
            || $user->can('patients.view_any');
    }

    public function view(User $user, PatientProfile $patientProfile): bool
    {
        if ($user->hasRole(UserRole::Patient->value)) {
            return $user->patientProfile?->id === $patientProfile->id;
        }

        if ($user->hasRole(UserRole::Cardiologist->value)) {
            if ($user->can('patients.view_any')) {
                return true;
            }

            return $user->cardiologistProfile !== null
                && $patientProfile->cardiologist_profile_id === $user->cardiologistProfile->id;
        }

        return $user->hasRole(UserRole::Admin->value);
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole([UserRole::Admin->value, UserRole::Cardiologist->value])
            && $user->can('patients.create');
    }

    public function update(User $user, PatientProfile $patientProfile): bool
    {
        if ($user->hasRole(UserRole::Cardiologist->value)) {
            return $user->cardiologistProfile !== null
                && $patientProfile->cardiologist_profile_id === $user->cardiologistProfile->id;
        }

        return $user->hasRole(UserRole::Admin->value);
    }

    public function delete(User $user, PatientProfile $patientProfile): bool
    {
        return $user->hasRole(UserRole::Admin->value);
    }
}
