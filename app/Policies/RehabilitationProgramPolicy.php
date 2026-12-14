<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\RehabilitationProgram;
use App\Models\User;

class RehabilitationProgramPolicy
{
    public function view(User $user, RehabilitationProgram $program): bool
    {
        if ($user->hasRole(UserRole::Patient->value)) {
            return $user->patientProfile?->id === $program->patient_profile_id;
        }

        if ($user->hasRole(UserRole::Cardiologist->value)) {
            return $user->cardiologistProfile !== null
                && $program->patientProfile?->cardiologist_profile_id === $user->cardiologistProfile->id;
        }

        return $user->hasRole(UserRole::Admin->value);
    }

    public function create(User $user): bool
    {
        return $user->hasRole(UserRole::Cardiologist->value) && $user->can('programs.manage');
    }

    public function update(User $user, RehabilitationProgram $program): bool
    {
        return $user->hasRole(UserRole::Cardiologist->value)
            && $user->cardiologistProfile !== null
            && $program->patientProfile?->cardiologist_profile_id === $user->cardiologistProfile->id;
    }

    public function delete(User $user, RehabilitationProgram $program): bool
    {
        return $this->update($user, $program);
    }
}
