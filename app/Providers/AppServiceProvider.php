<?php

namespace App\Providers;

use App\Enums\UserRole;
use App\Models\MedicalDocument;
use App\Models\MedicalNote;
use App\Models\MedicalRecord;
use App\Models\PatientAlert;
use App\Models\PatientProfile;
use App\Models\RehabilitationProgram;
use App\Models\User;
use App\Policies\MedicalDocumentPolicy;
use App\Policies\MedicalNotePolicy;
use App\Policies\MedicalRecordPolicy;
use App\Policies\PatientAlertPolicy;
use App\Policies\PatientProfilePolicy;
use App\Policies\RehabilitationProgramPolicy;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Spatie\Health\Checks\Checks\CacheCheck;
use Spatie\Health\Checks\Checks\DatabaseCheck;
use Spatie\Health\Checks\Checks\DebugModeCheck;
use Spatie\Health\Checks\Checks\EnvironmentCheck;
use Spatie\Health\Checks\Checks\UsedDiskSpaceCheck;
use Spatie\Health\Facades\Health;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Model::preventLazyLoading(! $this->app->isProduction());

        Gate::before(function (User $user): ?bool {
            if ($user->hasRole(UserRole::SuperAdmin->value)) {
                return true;
            }

            return null;
        });

        Gate::policy(PatientProfile::class, PatientProfilePolicy::class);
        Gate::policy(MedicalRecord::class, MedicalRecordPolicy::class);
        Gate::policy(RehabilitationProgram::class, RehabilitationProgramPolicy::class);
        Gate::policy(PatientAlert::class, PatientAlertPolicy::class);
        Gate::policy(MedicalDocument::class, MedicalDocumentPolicy::class);
        Gate::policy(MedicalNote::class, MedicalNotePolicy::class);

        Health::checks([
            DatabaseCheck::new(),
            CacheCheck::new(),
            UsedDiskSpaceCheck::new()
                ->warnWhenUsedSpaceIsAbovePercentage(75)
                ->failWhenUsedSpaceIsAbovePercentage(90),
            EnvironmentCheck::new(),
            DebugModeCheck::new(),
        ]);
    }
}
