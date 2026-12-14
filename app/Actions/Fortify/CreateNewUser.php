<?php

namespace App\Actions\Fortify;

use App\Enums\PatientStatus;
use App\Enums\UserRole;
use App\Models\MedicalRecord;
use App\Models\PatientProfile;
use App\Models\PlatformSetting;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules;

    /**
     * Validate and create a newly registered user under controlled registration rules.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        if (! (bool) PlatformSetting::getValue('registration.allow_public', false)) {
            throw ValidationException::withMessages([
                'email' => 'L’inscription publique est désactivée. Veuillez contacter votre cardiologue ou votre établissement.',
            ]);
        }

        Validator::make($input, [
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique(User::class),
            ],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => $this->passwordRules(),
        ])->validate();

        return DB::transaction(function () use ($input): User {
            $user = User::create([
                'name' => trim($input['first_name'].' '.$input['last_name']),
                'first_name' => $input['first_name'],
                'last_name' => $input['last_name'],
                'email' => strtolower($input['email']),
                'phone' => $input['phone'] ?? null,
                'password' => $input['password'],
                'is_active' => true,
            ]);

            $user->assignRole(UserRole::Patient->value);

            $profile = PatientProfile::create([
                'user_id' => $user->id,
                'enrollment_date' => now()->toDateString(),
                'status' => PatientStatus::Active,
            ]);

            MedicalRecord::create([
                'patient_profile_id' => $profile->id,
            ]);

            return $user;
        });
    }
}
