<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\MedicalNote;
use App\Models\User;

class MedicalNotePolicy
{
    public function view(User $user, MedicalNote $note): bool
    {
        if ($user->hasRole(UserRole::Patient->value)) {
            return $note->is_visible_to_patient
                && $user->patientProfile?->id === $note->patient_profile_id;
        }

        if ($user->hasRole(UserRole::Cardiologist->value)) {
            return $user->cardiologistProfile !== null
                && $note->patientProfile?->cardiologist_profile_id === $user->cardiologistProfile->id;
        }

        return $user->hasRole(UserRole::Admin->value);
    }

    public function update(User $user, MedicalNote $note): bool
    {
        return $user->hasRole(UserRole::Cardiologist->value)
            && $note->author_id === $user->id;
    }

    public function delete(User $user, MedicalNote $note): bool
    {
        return $this->update($user, $note);
    }
}
