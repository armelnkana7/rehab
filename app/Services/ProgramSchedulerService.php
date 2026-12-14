<?php

namespace App\Services;

use App\Enums\ExerciseIntensity;
use App\Enums\ProgramStatus;
use App\Enums\SessionStatus;
use App\Models\CardiologistProfile;
use App\Models\Exercise;
use App\Models\PatientProfile;
use App\Models\RehabilitationPhase;
use App\Models\RehabilitationProgram;
use App\Models\ScheduledSession;
use App\Models\ScheduledSessionExercise;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class ProgramSchedulerService
{
    /**
     * Create a rehabilitation program with an initial phase and automatically scheduled sessions.
     *
     * @param  array{
     *     title: string,
     *     description?: string|null,
     *     objectives?: string|null,
     *     duration_weeks: int,
     *     sessions_per_week: int,
     *     starts_at: string,
     *     target_intensity: string,
     *     target_borg_min?: int,
     *     target_borg_max?: int,
     *     exercise_ids: array<int, int>
     * }  $data
     */
    public function createProgram(
        PatientProfile $patient,
        CardiologistProfile $cardiologist,
        array $data,
    ): RehabilitationProgram {
        return DB::transaction(function () use ($patient, $cardiologist, $data): RehabilitationProgram {
            $startsAt = Carbon::parse($data['starts_at']);
            $endsAt = $startsAt->copy()->addWeeks($data['duration_weeks']);
            $intensity = ExerciseIntensity::from($data['target_intensity']);

            $program = RehabilitationProgram::create([
                'patient_profile_id' => $patient->id,
                'cardiologist_profile_id' => $cardiologist->id,
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'objectives' => $data['objectives'] ?? null,
                'duration_weeks' => $data['duration_weeks'],
                'sessions_per_week' => $data['sessions_per_week'],
                'starts_at' => $startsAt->toDateString(),
                'ends_at' => $endsAt->toDateString(),
                'status' => ProgramStatus::Active,
            ]);

            $phase = RehabilitationPhase::create([
                'rehabilitation_program_id' => $program->id,
                'order' => 1,
                'name' => 'Phase 1 — Progression supervisée',
                'description' => $data['objectives'] ?? 'Programme progressif adapté au profil cardiaque.',
                'duration_weeks' => $data['duration_weeks'],
                'target_borg_min' => $data['target_borg_min'] ?? 11,
                'target_borg_max' => $data['target_borg_max'] ?? 13,
                'target_intensity' => $intensity,
            ]);

            $exercises = Exercise::query()
                ->whereIn('id', $data['exercise_ids'])
                ->get();

            $estimatedMinutes = max(15, (int) $exercises->sum('default_duration_minutes'));
            $sessionsPerWeek = max(1, min(7, $data['sessions_per_week']));
            $dayStep = max(1, (int) floor(7 / $sessionsPerWeek));

            $sessionNumber = 1;
            $weeksToSchedule = min($data['duration_weeks'], 4);

            for ($week = 0; $week < $weeksToSchedule; $week++) {
                for ($slot = 0; $slot < $sessionsPerWeek; $slot++) {
                    $sessionDate = $startsAt->copy()->addWeeks($week)->addDays($slot * $dayStep);

                    $scheduled = ScheduledSession::create([
                        'rehabilitation_program_id' => $program->id,
                        'rehabilitation_phase_id' => $phase->id,
                        'patient_profile_id' => $patient->id,
                        'title' => "Séance {$sessionNumber} — {$program->title}",
                        'scheduled_date' => $sessionDate->toDateString(),
                        'scheduled_time' => '10:00:00',
                        'estimated_duration_minutes' => $estimatedMinutes,
                        'target_intensity' => $intensity,
                        'instructions' => 'Échauffez-vous doucement et respectez la zone de Borg prescrite.',
                        'status' => SessionStatus::Scheduled,
                    ]);

                    foreach ($exercises->values() as $order => $exercise) {
                        ScheduledSessionExercise::create([
                            'scheduled_session_id' => $scheduled->id,
                            'exercise_id' => $exercise->id,
                            'order' => $order + 1,
                            'prescribed_duration_seconds' => $exercise->default_duration_minutes * 60,
                            'target_intensity' => $intensity,
                        ]);
                    }

                    $sessionNumber++;
                }
            }

            return $program;
        });
    }
}
