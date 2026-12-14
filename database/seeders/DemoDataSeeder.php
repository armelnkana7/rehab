<?php

namespace Database\Seeders;

use App\Enums\AlertPriority;
use App\Enums\AlertStatus;
use App\Enums\AlertType;
use App\Enums\ExerciseIntensity;
use App\Enums\Gender;
use App\Enums\HeartFailureType;
use App\Enums\MedicalNoteCategory;
use App\Enums\NyhaClass;
use App\Enums\PatientStatus;
use App\Enums\ProgramStatus;
use App\Enums\SessionStatus;
use App\Enums\UserRole;
use App\Enums\VitalSignContext;
use App\Models\CardiologistProfile;
use App\Models\DailyHealthMetric;
use App\Models\Diagnosis;
use App\Models\Establishment;
use App\Models\Exercise;
use App\Models\ExerciseSession;
use App\Models\MedicalNote;
use App\Models\MedicalRecord;
use App\Models\PatientAlert;
use App\Models\PatientProfile;
use App\Models\RehabilitationPhase;
use App\Models\RehabilitationProgram;
use App\Models\ScheduledSession;
use App\Models\ScheduledSessionExercise;
use App\Models\TreatmentRecord;
use App\Models\User;
use App\Models\VitalSign;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $establishment = Establishment::updateOrCreate(
            ['code' => 'CHU-CARDIO-01'],
            [
                'name' => 'Institut Cœur & Réadaptation Paris-Centre',
                'address' => '42 Avenue de la République',
                'city' => 'Paris',
                'postal_code' => '75011',
                'phone' => '01 42 68 50 00',
                'email' => 'contact@institut-cardiorehab.fr',
                'is_active' => true,
            ],
        );

        // Super Admin
        $superAdmin = User::updateOrCreate(
            ['email' => 'admin@cardiorehab.fr'],
            [
                'name' => 'Claire Moreau',
                'first_name' => 'Claire',
                'last_name' => 'Moreau',
                'phone' => '06 10 20 30 40',
                'password' => Hash::make('Password123!'),
                'email_verified_at' => now(),
                'is_active' => true,
            ],
        );
        $superAdmin->syncRoles([UserRole::SuperAdmin->value]);

        // Cardiologue référent
        $cardioUser = User::updateOrCreate(
            ['email' => 'cardiologue@cardiorehab.fr'],
            [
                'name' => 'Dr Marc Laurent',
                'first_name' => 'Marc',
                'last_name' => 'Laurent',
                'phone' => '06 22 33 44 55',
                'password' => Hash::make('Password123!'),
                'email_verified_at' => now(),
                'is_active' => true,
            ],
        );
        $cardioUser->syncRoles([UserRole::Cardiologist->value]);

        $cardiologist = CardiologistProfile::updateOrCreate(
            ['user_id' => $cardioUser->id],
            [
                'establishment_id' => $establishment->id,
                'rpps_number' => '10004567891',
                'specialty' => 'Cardiologie & Réadaptation cardiovasculaire',
                'title' => 'Dr',
                'bio' => 'Cardiologue spécialisé dans la télé-réadaptation de l’insuffisance cardiaque chronique.',
                'max_patients' => 80,
            ],
        );

        // Patient démo principal
        $patientUser = User::updateOrCreate(
            ['email' => 'patient@cardiorehab.fr'],
            [
                'name' => 'Jean Dupont',
                'first_name' => 'Jean',
                'last_name' => 'Dupont',
                'phone' => '06 45 67 89 01',
                'password' => Hash::make('Password123!'),
                'email_verified_at' => now(),
                'is_active' => true,
            ],
        );
        $patientUser->syncRoles([UserRole::Patient->value]);

        $patient = PatientProfile::updateOrCreate(
            ['user_id' => $patientUser->id],
            [
                'cardiologist_profile_id' => $cardiologist->id,
                'establishment_id' => $establishment->id,
                'date_of_birth' => '1958-04-16',
                'gender' => Gender::Male,
                'height_cm' => 174,
                'baseline_weight_kg' => 78.5,
                'emergency_contact_name' => 'Marie Dupont (Épouse)',
                'emergency_contact_phone' => '06 45 67 89 02',
                'address' => '18 Rue des Lilas, 75011 Paris',
                'enrollment_date' => now()->subWeeks(3)->toDateString(),
                'status' => PatientStatus::Active,
            ],
        );

        $medicalRecord = MedicalRecord::updateOrCreate(
            ['patient_profile_id' => $patient->id],
            [
                'heart_failure_type' => HeartFailureType::HfRef,
                'lvef_percentage' => 38.0,
                'nyha_class' => NyhaClass::ClassII,
                'resting_hr_target_min' => 55,
                'resting_hr_target_max' => 75,
                'exercise_hr_max' => 115,
                'medical_history' => 'Insuffisance cardiaque ischémique stabilisée, HTA contrôlée.',
                'surgical_history' => 'Angioplastie IVA (2024).',
                'allergies' => 'Aucune allergie médicamenteuse connue.',
                'risk_factors' => 'Ancien tabagisme sevré, dyslipidémie traitée.',
                'updated_by' => $cardioUser->id,
            ],
        );

        if ($medicalRecord->diagnoses()->count() === 0) {
            Diagnosis::create([
                'medical_record_id' => $medicalRecord->id,
                'icd10_code' => 'I50.1',
                'title' => 'Insuffisance ventriculaire gauche chronique (HFrEF)',
                'description' => 'Stabilisée sous quadrithérapie optimale, FEVG 38%.',
                'diagnosed_at' => now()->subMonths(6)->toDateString(),
                'is_primary' => true,
                'status' => 'chronic',
                'recorded_by' => $cardioUser->id,
            ]);
        }

        if ($medicalRecord->treatmentRecords()->count() === 0) {
            $treatments = [
                ['medication_name' => 'Bisoprolol', 'dosage' => '5 mg', 'frequency' => '1 fois / jour (matin)', 'instructions' => 'À prendre au petit-déjeuner.'],
                ['medication_name' => 'Sacubitril / Valsartan', 'dosage' => '49/51 mg', 'frequency' => '2 fois / jour (matin et soir)', 'instructions' => 'Surveiller la pression artérielle.'],
                ['medication_name' => 'Dapagliflozine', 'dosage' => '10 mg', 'frequency' => '1 fois / jour (matin)', 'instructions' => 'Hydratation régulière selon consigne.'],
                ['medication_name' => 'Furosémide', 'dosage' => '40 mg', 'frequency' => '1 fois / jour (matin)', 'instructions' => 'Diurétique — pesée quotidienne recommandée.'],
            ];

            foreach ($treatments as $treatment) {
                TreatmentRecord::create($treatment + [
                    'medical_record_id' => $medicalRecord->id,
                    'started_at' => now()->subMonths(4)->toDateString(),
                    'is_active' => true,
                    'prescribed_by' => $cardioUser->id,
                ]);
            }
        }

        if ($patient->rehabilitationPrograms()->count() === 0) {
            $program = RehabilitationProgram::create([
                'patient_profile_id' => $patient->id,
                'cardiologist_profile_id' => $cardiologist->id,
                'title' => 'Programme de réadaptation cardiaque — Phase initiale',
                'description' => 'Reprise progressive de l’activité aérobie et renforcement doux à domicile sur 8 semaines.',
                'objectives' => 'Améliorer la distance de marche, stabiliser le poids et maintenir un Borg entre 11 et 13.',
                'duration_weeks' => 8,
                'sessions_per_week' => 3,
                'starts_at' => now()->subWeeks(2)->toDateString(),
                'ends_at' => now()->addWeeks(6)->toDateString(),
                'status' => ProgramStatus::Active,
            ]);

            $phase1 = RehabilitationPhase::create([
                'rehabilitation_program_id' => $program->id,
                'order' => 1,
                'name' => 'Phase 1 — Reprise douce',
                'description' => 'Adaptation cardiovasculaire et apprentissage de l’auto-surveillance.',
                'duration_weeks' => 4,
                'target_borg_min' => 11,
                'target_borg_max' => 13,
                'target_intensity' => ExerciseIntensity::Light,
            ]);

            $exercises = Exercise::query()->get();

            // 3 séances passées terminées + 1 séance aujourd'hui + 2 séances à venir
            $offsets = [-6, -4, -2, 0, 2, 4];
            foreach ($offsets as $index => $dayOffset) {
                $isPast = $dayOffset < 0;
                $sessionDate = now()->addDays($dayOffset);

                $scheduled = ScheduledSession::create([
                    'rehabilitation_program_id' => $program->id,
                    'rehabilitation_phase_id' => $phase1->id,
                    'patient_profile_id' => $patient->id,
                    'title' => 'Séance '.($index + 1).' — Endurance & Respiration',
                    'scheduled_date' => $sessionDate->toDateString(),
                    'scheduled_time' => '10:00:00',
                    'estimated_duration_minutes' => 30,
                    'target_intensity' => ExerciseIntensity::Light,
                    'instructions' => 'Prenez votre fréquence cardiaque au repos avant de démarrer. Respectez une zone de Borg entre 11 et 13.',
                    'status' => $isPast ? SessionStatus::Completed : SessionStatus::Scheduled,
                ]);

                foreach ($exercises->take(3)->values() as $order => $exercise) {
                    ScheduledSessionExercise::create([
                        'scheduled_session_id' => $scheduled->id,
                        'exercise_id' => $exercise->id,
                        'order' => $order + 1,
                        'prescribed_duration_seconds' => $exercise->default_duration_minutes * 60,
                        'target_intensity' => $exercise->default_intensity,
                    ]);
                }

                if ($isPast) {
                    ExerciseSession::create([
                        'scheduled_session_id' => $scheduled->id,
                        'patient_profile_id' => $patient->id,
                        'started_at' => $sessionDate->copy()->setTime(10, 5),
                        'completed_at' => $sessionDate->copy()->setTime(10, 35),
                        'actual_duration_seconds' => 1800,
                        'borg_score' => 12 + ($index % 2),
                        'perceived_difficulty' => 'mild',
                        'patient_notes' => 'Bonne tolérance générale, récupération rapide.',
                        'pre_session_hr' => 66,
                        'post_session_hr' => 94,
                        'status' => SessionStatus::Completed,
                    ]);
                }
            }
        }

        // Suivi quotidien des 7 derniers jours
        if ($patient->dailyHealthMetrics()->count() === 0) {
            $weights = [78.4, 78.3, 78.5, 78.2, 78.4, 78.6, 78.5];
            $hrs = [66, 68, 65, 67, 64, 69, 66];
            $systolics = [122, 124, 120, 125, 118, 126, 121];
            $diastolics = [74, 76, 72, 75, 72, 78, 74];

            foreach ($weights as $idx => $weight) {
                $day = now()->subDays(6 - $idx);
                $metric = DailyHealthMetric::create([
                    'patient_profile_id' => $patient->id,
                    'recorded_date' => $day->toDateString(),
                    'weight_kg' => $weight,
                    'fatigue_level' => 3 + ($idx % 2),
                    'dyspnea_level' => 2,
                    'edema_present' => false,
                    'medication_taken' => true,
                    'observations' => 'Journée calme, bonne nuit de sommeil.',
                ]);

                VitalSign::create([
                    'patient_profile_id' => $patient->id,
                    'daily_health_metric_id' => $metric->id,
                    'recorded_at' => $day->copy()->setTime(8, 30),
                    'heart_rate_bpm' => $hrs[$idx],
                    'systolic_bp' => $systolics[$idx],
                    'diastolic_bp' => $diastolics[$idx],
                    'oxygen_saturation' => 97,
                    'context' => VitalSignContext::Resting,
                ]);
            }
        }

        if ($patient->medicalNotes()->count() === 0) {
            MedicalNote::create([
                'patient_profile_id' => $patient->id,
                'author_id' => $cardioUser->id,
                'title' => 'Recommandation — Poursuite du programme',
                'content' => 'Très bonne observance sur les 2 premières semaines. Maintenez la marche quotidienne de 20 minutes en restant dans la zone de Borg 11 à 13.',
                'category' => MedicalNoteCategory::Recommendation,
                'is_visible_to_patient' => true,
            ]);
        }

        if ($patient->alerts()->count() === 0) {
            PatientAlert::create([
                'patient_profile_id' => $patient->id,
                'cardiologist_profile_id' => $cardiologist->id,
                'type' => AlertType::Manual,
                'priority' => AlertPriority::Low,
                'title' => 'Bilan intermédiaire à planifier',
                'message' => 'Prévoir un point téléconsultation à l’issue de la semaine 4 pour ajuster l’intensité.',
                'status' => AlertStatus::Open,
            ]);
        }
    }
}
