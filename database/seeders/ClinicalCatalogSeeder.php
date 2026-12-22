<?php

namespace Database\Seeders;

use App\Enums\ExerciseIntensity;
use App\Models\Exercise;
use App\Models\ExerciseType;
use App\Models\PlatformSetting;
use App\Models\Symptom;
use Illuminate\Database\Seeder;

class ClinicalCatalogSeeder extends Seeder
{
    public function run(): void
    {
        $types = [
            [
                'slug' => 'endurance',
                'name' => 'Exercices d’endurance',
                'description' => 'Marche continue ou fractionnée pour améliorer la capacité cardiorespiratoire.',
                'icon' => 'Footprints',
                'color' => '#0EA5E9',
            ],
            [
                'slug' => 'renforcement',
                'name' => 'Renforcement musculaire',
                'description' => 'Assis-debout, flexion-extension des genoux, élévations pointe des pieds et élastique.',
                'icon' => 'Dumbbell',
                'color' => '#0C4A6E',
            ],
            [
                'slug' => 'respiration',
                'name' => 'Exercices respiratoires',
                'description' => 'Respiration diaphragmatique, lèvres pincées et entraînement inspiratoire.',
                'icon' => 'Wind',
                'color' => '#16A34A',
            ],
            [
                'slug' => 'mobilite',
                'name' => 'Mobilité et souplesse',
                'description' => 'Mobilisation douce des chevilles, épaules et hanches, étirements doux.',
                'icon' => 'Sparkles',
                'color' => '#38BDF8',
            ],
            [
                'slug' => 'equilibre',
                'name' => 'Équilibre et coordination',
                'description' => 'Transferts de poids, station debout avec appui et coordination adaptée.',
                'icon' => 'Scale',
                'color' => '#F59E0B',
            ],
            [
                'slug' => 'fonctionnel',
                'name' => 'Exercices fonctionnels',
                'description' => 'Changements de position, marche adaptée et gestes de la vie quotidienne.',
                'icon' => 'Activity',
                'color' => '#E11D48',
            ],
        ];

        $typeModels = [];
        foreach ($types as $typeData) {
            $typeModels[$typeData['slug']] = ExerciseType::updateOrCreate(
                ['slug' => $typeData['slug']],
                $typeData,
            );
        }

        $exercises = [
            [
                'type' => 'endurance',
                'slug' => 'marche-active-terrain-plat',
                'name' => 'Marche continue ou fractionnée',
                'description' => 'Marche à allure régulière permettant de parler sans essoufflement excessif.',
                'objective' => 'Améliorer la tolérance à l’effort et l’endurance cardiorespiratoire.',
                'indications' => 'Insuffisance cardiaque chronique stable (NYHA I–III).',
                'instructions' => "1. Commencez par 3 minutes à allure très lente.\n2. Poursuivez à allure confortable (Borg 11-13).\n3. Gardez les épaules relâchées et respirez régulièrement.\n4. Terminez par 3 minutes de marche lente.",
                'safety_precautions' => 'Arrêtez immédiatement en cas de douleur thoracique, vertige ou essoufflement inhabituel.',
                'equipment_needed' => 'Chaussures fermées confortables, montre ou téléphone.',
                'progression_notes' => 'Phase 1 : 10–15 min fractionnée. Phase 2 : 20–25 min. Phase 3 : 30–40 min.',
                'default_duration_minutes' => 20,
                'default_intensity' => ExerciseIntensity::Light,
            ],
            [
                'type' => 'renforcement',
                'slug' => 'lever-de-chaise-controle',
                'name' => 'Assis-debout contrôlé',
                'description' => 'Renforcement des membres inférieurs et de la stabilité.',
                'objective' => 'Préserver la force des quadriceps et l’autonomie fonctionnelle.',
                'indications' => 'Déconditionnement musculaire des membres inférieurs.',
                'instructions' => "1. Asseyez-vous au bord d'une chaise stable.\n2. Levez-vous en expirant sans bloquer votre respiration.\n3. Rasseyez-vous lentement en contrôlant la descente.\n4. 2 séries de 8 à 10 répétitions avec 1 min de pause.",
                'safety_precautions' => 'Évitez toute apnée pendant l’effort (manœuvre de Valsalva).',
                'equipment_needed' => 'Chaise stable sans roulettes.',
                'progression_notes' => 'Augmenter progressivement de 2 séries × 6 rép. à 3 séries × 12 rép.',
                'default_duration_minutes' => 10,
                'default_intensity' => ExerciseIntensity::Light,
            ],
            [
                'type' => 'respiration',
                'slug' => 'respiration-abdominale-levres-pincees',
                'name' => 'Respiration diaphragmatique à lèvres pincées',
                'description' => 'Ventilation contrôlée pour réduire la dyspnée et récupérer après l’effort.',
                'objective' => 'Améliorer l’efficacité ventilatoire et abaisser la fréquence cardiaque.',
                'indications' => 'Dyspnée d’effort légère à modérée.',
                'instructions' => "1. Assis dos droit, posez une main sur le ventre.\n2. Inspirez par le nez pendant 3 secondes.\n3. Expirez doucement lèvres pincées pendant 6 secondes.\n4. Répétez 10 cycles calmes.",
                'safety_precautions' => 'Ne forcez pas l’inspiration pour éviter tout étourdissement.',
                'equipment_needed' => 'Aucun matériel.',
                'progression_notes' => 'Intégrer systématiquement avant et après les séances.',
                'default_duration_minutes' => 8,
                'default_intensity' => ExerciseIntensity::VeryLight,
            ],
            [
                'type' => 'mobilite',
                'slug' => 'mobilisation-epaules-chevilles',
                'name' => 'Mobilisation douce chevilles, épaules et hanches',
                'description' => 'Échauffement articulaire et retour au calme circulatoire.',
                'objective' => 'Préparer les articulations et faciliter le retour veineux.',
                'indications' => 'Échauffement et récupération de toutes les séances.',
                'instructions' => "1. 10 rotations lentes des épaules vers l'arrière.\n2. En position assise, 10 flexions-extensions de chaque cheville.\n3. Terminez par 5 respirations profondes.",
                'safety_precautions' => 'Mouvements lents, sans douleur articulaire.',
                'equipment_needed' => 'Chaise stable.',
                'progression_notes' => 'Augmenter légèrement l’amplitude selon le confort.',
                'default_duration_minutes' => 10,
                'default_intensity' => ExerciseIntensity::VeryLight,
            ],
            [
                'type' => 'equilibre',
                'slug' => 'transfert-poids-station-appui',
                'name' => 'Transferts de poids avec appui',
                'description' => 'Travail d’équilibre en toute sécurité près d’un support stable.',
                'objective' => 'Améliorer l’équilibre statique et prévenir les chutes.',
                'indications' => 'Patients présentant une instabilité ou fatigue à la station debout.',
                'instructions' => "1. Tenez-vous debout près d'un mur ou du dossier d'une chaise.\n2. Transférez doucement le poids du corps sur la jambe droite puis gauche.\n3. Maintenez 5 secondes de chaque côté.\n4. Répétez 8 fois.",
                'safety_precautions' => 'Toujours garder un appui stable à portée de main.',
                'equipment_needed' => 'Chaise stable ou plan de travail.',
                'progression_notes' => 'Réduire progressivement la pression de la main d’appui.',
                'default_duration_minutes' => 8,
                'default_intensity' => ExerciseIntensity::VeryLight,
            ],
            [
                'type' => 'fonctionnel',
                'slug' => 'changements-position-gestes-quotidiens',
                'name' => 'Changements de position & gestes quotidiens',
                'description' => 'Simulation contrôlée de mouvements de la vie de tous les jours.',
                'objective' => 'Renforcer l’autonomie dans les activités domestiques courantes.',
                'indications' => 'Reprise progressive des activités quotidiennes à domicile.',
                'instructions' => "1. Passez de la position assise à debout lentement.\n2. Faites quelques pas jusqu'à un point fixe et revenez.\n3. Respirez calmement à chaque changement de position.\n4. Faites une pause de 1 minute entre chaque cycle.",
                'safety_precautions' => 'Se relever lentement pour éviter l’hypotension orthostatique.',
                'equipment_needed' => 'Espace dégagé à domicile, chaise stable.',
                'progression_notes' => 'Augmenter progressivement la distance parcourue.',
                'default_duration_minutes' => 10,
                'default_intensity' => ExerciseIntensity::Light,
            ],
        ];

        foreach ($exercises as $exercise) {
            Exercise::updateOrCreate(
                ['slug' => $exercise['slug']],
                [
                    'exercise_type_id' => $typeModels[$exercise['type']]->id,
                    'name' => $exercise['name'],
                    'description' => $exercise['description'],
                    'objective' => $exercise['objective'],
                    'indications' => $exercise['indications'],
                    'instructions' => $exercise['instructions'],
                    'safety_precautions' => $exercise['safety_precautions'],
                    'equipment_needed' => $exercise['equipment_needed'],
                    'progression_notes' => $exercise['progression_notes'],
                    'default_duration_minutes' => $exercise['default_duration_minutes'],
                    'default_intensity' => $exercise['default_intensity'],
                    'is_active' => true,
                ],
            );
        }

        $symptoms = [
            ['code' => 'chest_pain', 'name' => 'Douleur thoracique / Oppression', 'is_critical_by_default' => true],
            ['code' => 'syncope', 'name' => 'Malaise / Vertige important', 'is_critical_by_default' => true],
            ['code' => 'severe_dyspnea', 'name' => 'Essoufflement inhabituel au repos', 'is_critical_by_default' => true],
            ['code' => 'palpitations', 'name' => 'Palpitations / Rythme irrégulier', 'is_critical_by_default' => false],
            ['code' => 'ankle_edema', 'name' => 'Gonflement des chevilles / jambes', 'is_critical_by_default' => false],
            ['code' => 'orthopnea', 'name' => 'Difficulté à respirer allongé', 'is_critical_by_default' => true],
            ['code' => 'unusual_fatigue', 'name' => 'Fatigue inhabituelle marquée', 'is_critical_by_default' => false],
            ['code' => 'nocturnal_cough', 'name' => 'Toux nocturne persistante', 'is_critical_by_default' => false],
        ];

        foreach ($symptoms as $symptom) {
            Symptom::updateOrCreate(['code' => $symptom['code']], $symptom + ['is_active' => true]);
        }

        $settings = [
            ['key' => 'alert.weight_gain_kg_48h', 'value' => '2.0', 'group' => 'clinical_thresholds', 'type' => 'float', 'description' => 'Prise de poids maximale (kg) en 48-72h avant alerte'],
            ['key' => 'alert.systolic_bp_max', 'value' => '160', 'group' => 'clinical_thresholds', 'type' => 'integer', 'description' => 'Pression artérielle systolique haute (mmHg)'],
            ['key' => 'alert.systolic_bp_min', 'value' => '90', 'group' => 'clinical_thresholds', 'type' => 'integer', 'description' => 'Pression artérielle systolique basse (mmHg)'],
            ['key' => 'alert.resting_hr_max', 'value' => '110', 'group' => 'clinical_thresholds', 'type' => 'integer', 'description' => 'Fréquence cardiaque au repos haute (bpm)'],
            ['key' => 'alert.resting_hr_min', 'value' => '45', 'group' => 'clinical_thresholds', 'type' => 'integer', 'description' => 'Fréquence cardiaque au repos basse (bpm)'],
            ['key' => 'alert.borg_max', 'value' => '17', 'group' => 'clinical_thresholds', 'type' => 'integer', 'description' => 'Score de Borg déclenchant une alerte'],
            ['key' => 'registration.allow_public', 'value' => 'false', 'group' => 'security', 'type' => 'boolean', 'description' => 'Autoriser l’inscription publique (contrôlée)'],
            ['key' => 'notifications.session_reminders_enabled', 'value' => 'true', 'group' => 'notifications', 'type' => 'boolean', 'description' => 'Activer les rappels quotidiens de séances'],
        ];

        foreach ($settings as $setting) {
            PlatformSetting::updateOrCreate(['key' => $setting['key']], $setting);
        }
    }
}
