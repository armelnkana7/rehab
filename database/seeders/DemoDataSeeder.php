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
use App\Models\Message;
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
        $hgy = Establishment::updateOrCreate(
            ['code' => 'HGY-CARDIO-01'],
            [
                'name' => 'Hôpital Général de Yaoundé — Service de Cardiologie',
                'address' => 'Quartier Ngousso, BP 5408',
                'city' => 'Yaoundé',
                'postal_code' => '00237',
                'phone' => '+237 222 21 20 18',
                'email' => 'cardio@hgy-rehab.cm',
                'is_active' => true,
            ],
        );

        $hgd = Establishment::updateOrCreate(
            ['code' => 'HGD-CARDIO-02'],
            [
                'name' => 'Hôpital Général de Douala — Unité de Réadaptation Cardiaque',
                'address' => 'Quartier Beedi, BP 4856',
                'city' => 'Douala',
                'postal_code' => '00237',
                'phone' => '+237 233 37 01 44',
                'email' => 'cardio@hgd-rehab.cm',
                'is_active' => true,
            ],
        );

        // Super Admin
        $superAdmin = User::updateOrCreate(
            ['email' => 'admin@cardiorehab.cm'],
            [
                'name' => 'Aline Nkomo',
                'username' => 'admin',
                'first_name' => 'Aline',
                'last_name' => 'Nkomo',
                'phone' => '+237 699 12 34 56',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'consent_accepted_at' => now(),
                'is_active' => true,
            ],
        );
        $superAdmin->syncRoles([UserRole::SuperAdmin->value]);

        // Cardiologue référent
        $cardioUser = User::updateOrCreate(
            ['email' => 'cardiologue@cardiorehab.cm'],
            [
                'name' => 'Dr Alain Mbarga',
                'username' => 'dr.mbarga',
                'first_name' => 'Alain',
                'last_name' => 'Mbarga',
                'phone' => '+237 677 45 89 10',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'consent_accepted_at' => now(),
                'is_active' => true,
            ],
        );
        $cardioUser->syncRoles([UserRole::Cardiologist->value]);

        $cardiologist = CardiologistProfile::updateOrCreate(
            ['user_id' => $cardioUser->id],
            [
                'establishment_id' => $hgy->id,
                'rpps_number' => 'ONMC-CM-2048',
                'specialty' => 'Cardiologie & Réadaptation cardiovasculaire',
                'title' => 'Dr',
                'bio' => 'Cardiologue à l’Hôpital Général de Yaoundé, spécialisé dans le télésuivi de l’insuffisance cardiaque chronique.',
                'max_patients' => 80,
            ],
        );

        // Patient démo principal (Yaoundé)
        $patientUser = User::updateOrCreate(
            ['email' => 'patient@cardiorehab.cm'],
            [
                'name' => 'Samuel Kamga',
                'username' => 's.kamga',
                'first_name' => 'Samuel',
                'last_name' => 'Kamga',
                'phone' => '+237 690 34 56 78',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'consent_accepted_at' => now(),
                'is_active' => true,
            ],
        );
        $patientUser->syncRoles([UserRole::Patient->value]);

        $patient = PatientProfile::updateOrCreate(
            ['user_id' => $patientUser->id],
            [
                'cardiologist_profile_id' => $cardiologist->id,
                'establishment_id' => $hgy->id,
                'date_of_birth' => '1959-06-14',
                'gender' => Gender::Male,
                'height_cm' => 176,
                'baseline_weight_kg' => 81.5,
                'emergency_contact_name' => 'Clarisse Kamga (Épouse)',
                'emergency_contact_phone' => '+237 691 22 33 44',
                'address' => 'Quartier Bastos, Yaoundé',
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
                'medical_history' => 'Cardiopathie hypertensive et ischémique stabilisée, HTA suivie à l’HGY.',
                'surgical_history' => 'Aucun antécédent chirurgical cardiaque.',
                'allergies' => 'Aucune allergie médicamenteuse connue.',
                'risk_factors' => 'Hypertension artérielle ancienne, sédentarité en cours de correction.',
                'updated_by' => $cardioUser->id,
            ],
        );

        if ($medicalRecord->diagnoses()->count() === 0) {
            Diagnosis::create([
                'medical_record_id' => $medicalRecord->id,
                'icd10_code' => 'I50.1',
                'title' => 'Insuffisance ventriculaire gauche chronique (HFrEF)',
                'description' => 'Stabilisée sous traitement de fond optimal, FEVG 38%.',
                'diagnosed_at' => now()->subMonths(6)->toDateString(),
                'is_primary' => true,
                'status' => 'chronic',
                'recorded_by' => $cardioUser->id,
            ]);
        }

        if ($medicalRecord->treatmentRecords()->count() === 0) {
            $treatments = [
                ['medication_name' => 'Bisoprolol', 'dosage' => '5 mg', 'frequency' => '1 fois / jour (matin)', 'instructions' => 'À prendre au petit-déjeuner.'],
                ['medication_name' => 'Ramipril', 'dosage' => '5 mg', 'frequency' => '1 fois / jour (matin)', 'instructions' => 'Surveiller la pression artérielle régulièrement.'],
                ['medication_name' => 'Spironolactone', 'dosage' => '25 mg', 'frequency' => '1 fois / jour (matin)', 'instructions' => 'Contrôle ionogramme selon ordonnance.'],
                ['medication_name' => 'Furosémide', 'dosage' => '40 mg', 'frequency' => '1 fois / jour (matin)', 'instructions' => 'Diurétique — pesée matinale recommandée.'],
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
                'description' => 'Reprise progressive de la marche matinale et exercices respiratoires à domicile sur 8 semaines.',
                'objectives' => 'Améliorer la tolérance à l’effort, stabiliser le poids et maintenir un Borg entre 11 et 13.',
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

            $offsets = [-6, -4, -2, 0, 2, 4];
            foreach ($offsets as $index => $dayOffset) {
                $isPast = $dayOffset < 0;
                $sessionDate = now()->addDays($dayOffset);

                $scheduled = ScheduledSession::create([
                    'rehabilitation_program_id' => $program->id,
                    'rehabilitation_phase_id' => $phase1->id,
                    'patient_profile_id' => $patient->id,
                    'title' => 'Séance ' . ($index + 1) . ' — Marche & Respiration',
                    'scheduled_date' => $sessionDate->toDateString(),
                    'scheduled_time' => '07:30:00',
                    'estimated_duration_minutes' => 30,
                    'target_intensity' => ExerciseIntensity::Light,
                    'instructions' => 'Privilégiez la fraîcheur du matin. Prenez votre pouls au repos avant de démarrer et restez entre Borg 11 et 13.',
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
                        'started_at' => $sessionDate->copy()->setTime(7, 35),
                        'completed_at' => $sessionDate->copy()->setTime(8, 5),
                        'actual_duration_seconds' => 1800,
                        'borg_score' => 12 + ($index % 2),
                        'perceived_difficulty' => 'mild',
                        'patient_notes' => 'Bonne tolérance matinale, récupération rapide.',
                        'pre_session_hr' => 66,
                        'post_session_hr' => 94,
                        'status' => SessionStatus::Completed,
                    ]);
                }
            }
        }

        if ($patient->dailyHealthMetrics()->count() === 0) {
            $weights = [81.4, 81.3, 81.5, 81.2, 81.4, 81.6, 81.5];
            $hrs = [66, 68, 65, 67, 64, 69, 66];
            $systolics = [124, 126, 122, 125, 120, 126, 122];
            $diastolics = [76, 78, 74, 76, 72, 78, 75];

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
                    'observations' => 'Bonne nuit de sommeil, traitement pris au petit-déjeuner.',
                ]);

                VitalSign::create([
                    'patient_profile_id' => $patient->id,
                    'daily_health_metric_id' => $metric->id,
                    'recorded_at' => $day->copy()->setTime(7, 15),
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
                'content' => 'Excellente observance sur ces deux semaines M. Kamga. Poursuivez la marche matinale de 20 minutes en évitant les heures chaudes et limitez le sel dans les repas.',
                'category' => MedicalNoteCategory::Recommendation,
                'is_visible_to_patient' => true,
            ]);
        }

        if ($patient->messages()->count() === 0) {
            Message::create([
                'patient_profile_id' => $patient->id,
                'sender_id' => $cardioUser->id,
                'body' => 'Bonjour M. Kamga, bienvenue sur Cardio Rehab. N’hésitez pas à m’écrire ici si vous avez une question sur vos séances ou votre traitement.',
                'read_at' => now(),
            ]);
            Message::create([
                'patient_profile_id' => $patient->id,
                'sender_id' => $patientUser->id,
                'body' => 'Merci Docteur Mbarga ! J’ai bien démarré les marches du matin et je me sens déjà moins essoufflé.',
            ]);
        }

        // Deuxième patiente démo (Douala) avec une alerte clinique ouverte pour la démo cardiologue
        $patient2User = User::updateOrCreate(
            ['email' => 'mfotso@cardiorehab.cm'],
            [
                'name' => 'Marie-Claire Fotso',
                'username' => 'm.fotso',
                'first_name' => 'Marie-Claire',
                'last_name' => 'Fotso',
                'phone' => '+237 675 88 12 34',
                'password' => Hash::make('Password123!'),
                'email_verified_at' => now(),
                'consent_accepted_at' => now(),
                'is_active' => true,
            ],
        );
        $patient2User->syncRoles([UserRole::Patient->value]);

        $patient2 = PatientProfile::updateOrCreate(
            ['user_id' => $patient2User->id],
            [
                'cardiologist_profile_id' => $cardiologist->id,
                'establishment_id' => $hgd->id,
                'date_of_birth' => '1963-11-08',
                'gender' => Gender::Female,
                'height_cm' => 165,
                'baseline_weight_kg' => 72.0,
                'emergency_contact_name' => 'Paul Fotso (Fils)',
                'emergency_contact_phone' => '+237 674 11 22 33',
                'address' => 'Quartier Bonapriso, Douala',
                'enrollment_date' => now()->subWeeks(2)->toDateString(),
                'status' => PatientStatus::Active,
            ],
        );

        MedicalRecord::updateOrCreate(
            ['patient_profile_id' => $patient2->id],
            [
                'heart_failure_type' => HeartFailureType::HfMref,
                'lvef_percentage' => 44.0,
                'nyha_class' => NyhaClass::ClassIII,
                'resting_hr_target_min' => 58,
                'resting_hr_target_max' => 78,
                'exercise_hr_max' => 110,
                'medical_history' => 'Insuffisance cardiaque post-HTA, diabète de type 2 équilibré.',
                'allergies' => 'Aucune allergie connue.',
                'updated_by' => $cardioUser->id,
            ],
        );

        if ($patient2->alerts()->count() === 0) {
            PatientAlert::create([
                'patient_profile_id' => $patient2->id,
                'cardiologist_profile_id' => $cardiologist->id,
                'type' => AlertType::WeightGain,
                'priority' => AlertPriority::High,
                'title' => 'Prise de poids rapide détectée',
                'message' => 'Prise de poids de +2.3 kg en 48h (72.0 kg → 74.3 kg) avec léger gonflement des chevilles. Téléconsultation conseillée.',
                'status' => AlertStatus::Open,
            ]);
        }
    }
}
