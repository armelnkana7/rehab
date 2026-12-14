<?php

namespace App\Services;

use App\Enums\SessionStatus;
use App\Models\PatientProfile;
use Illuminate\Support\Collection;

class AdherenceCalculatorService
{
    public function forPatient(PatientProfile $patient): int
    {
        $dueSessionsCount = $patient->scheduledSessions()
            ->whereDate('scheduled_date', '<=', now()->toDateString())
            ->count();

        if ($dueSessionsCount === 0) {
            return 100;
        }

        $completedCount = $patient->scheduledSessions()
            ->whereDate('scheduled_date', '<=', now()->toDateString())
            ->where('status', SessionStatus::Completed)
            ->count();

        return (int) round(($completedCount / $dueSessionsCount) * 100);
    }

    /**
     * @param  Collection<int, PatientProfile>  $patients
     */
    public function averageForPatients(Collection $patients): int
    {
        if ($patients->isEmpty()) {
            return 0;
        }

        $sum = $patients->sum(fn (PatientProfile $patient): int => $this->forPatient($patient));

        return (int) round($sum / $patients->count());
    }
}
