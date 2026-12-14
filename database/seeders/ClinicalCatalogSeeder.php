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
                'name' => 'Endurance aérobie',
                'description' => 'Activités cardiovasculaires douces et progressives améliorant la tolérance à l’effort.',
                'icon' => 'Footprints',
                'color' => '#2563EB',
            ],
            [
                'slug' => 'renforcement',
                'name' => 'Renforcement musculaire doux',
                'description' => 'Exercices segmentaires sans blocage respiratoire pour préserver la masse musculaire.',
                'icon' => 'Dumbbell',
                'color' => '#123D73',
            ],
            [
                'slug' => 'respiration',
                'name' => 'Rééducation respiratoire',
                'description' => 'Techniques de ventilation contrôlée pour réduire la dyspnée et favoriser la récupération.',
                'icon' => 'Wind',
                'color' => '#16A34A',
            ],
            [
                'slug' => 'mobilite',
                'name' => 'Étirements & Mobilité',
                'description' => 'Assouplissements doux en début et fin de séance pour le retour au calme.',
                'icon' => 'Sparkles',
                'color' => '#60A5FA',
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
                'name' => 'Marche active sur terrain plat',
                'description' => 'Marche à allure régulière permettant de parler sans être essoufflé.',
                'instructions' => "1. Commencez par 3 minutes à allure très lente.\n2. Augmentez progressivement jusqu'à une allure confortable (Borg 11-13).\n3. Gardez les épaules relâchées et respirez régulièrement.\n4. Terminez par 3 minutes de marche lente pour le retour au calme.",
                'safety_precautions' => 'Arrêtez immédiatement en cas de douleur thoracique, vertige ou essoufflement inhabituel.',
                'default_duration_minutes' => 20,
                'default_intensity' => ExerciseIntensity::Light,
            ],
            [
                'type' => 'endurance',
                'slug' => 'velo-appartement-doux',
                'name' => 'Vélo d’appartement à résistance faible',
                'description' => 'Pédalage fluide à domicile avec cadence régulière (55–65 tr/min).',
                'instructions' => "1. Réglez la selle à bonne hauteur.\n2. Échauffez-vous 5 minutes sans résistance.\n3. Maintenez une cadence régulière pendant la phase principale.\n4. Diminuez la résistance sur les 3 dernières minutes.",
                'safety_precautions' => 'Hydratez-vous selon la restriction hydrique prescrite par votre cardiologue.',
                'default_duration_minutes' => 15,
                'default_intensity' => ExerciseIntensity::Moderate,
            ],
            [
                'type' => 'renforcement',
                'slug' => 'lever-de-chaise-controle',
                'name' => 'Lever de chaise contrôlé',
                'description' => 'Renforcement des quadriceps et de l’équilibre fonctionnel.',
                'instructions' => "1. Asseyez-vous au bord d'une chaise stable.\n2. Inspirez puis levez-vous lentement en expirant (ne bloquez jamais votre respiration).\n3. Rasseyez-vous doucement en contrôlant la descente.\n4. Réalisez 2 séries de 8 à 10 répétitions avec 1 minute de pause.",
                'safety_precautions' => 'Évitez toute manœuvre de Valsalva (apnée pendant l’effort).',
                'default_duration_minutes' => 10,
                'default_intensity' => ExerciseIntensity::Light,
            ],
            [
                'type' => 'respiration',
                'slug' => 'respiration-abdominale-levres-pincees',
                'name' => 'Respiration abdominale lèvres pincées',
                'description' => 'Apaisement de la fréquence cardiaque et amélioration de la ventilation.',
                'instructions' => "1. Installez-vous assis, dos droit, une main sur le ventre.\n2. Inspirez lentement par le nez pendant 3 secondes en gonflant le ventre.\n3. Expirez doucement par la bouche lèvres pincées pendant 6 secondes.\n4. Répétez 10 cycles calmes.",
                'safety_precautions' => 'Ne forcez pas l’inspiration pour éviter tout étourdissement.',
                'default_duration_minutes' => 8,
                'default_intensity' => ExerciseIntensity::VeryLight,
            ],
            [
                'type' => 'mobilite',
                'slug' => 'mobilisation-epaules-chevilles',
                'name' => 'Mobilisation douce épaules et chevilles',
                'description' => 'Échauffement articulaire et retour au calme circulatoire.',
                'instructions' => "1. Effectuez 10 rotations lentes des épaules vers l'arrière.\n2. En position assise, réalisez 10 flexions-extensions de chaque cheville.\n3. Terminez par 5 respirations profondes.",
                'safety_precautions' => 'Mouvements lents, sans douleur articulaire.',
                'default_duration_minutes' => 10,
                'default_intensity' => ExerciseIntensity::VeryLight,
            ],
        ];

        foreach ($exercises as $exercise) {
            Exercise::updateOrCreate(
                ['slug' => $exercise['slug']],
                [
                    'exercise_type_id' => $typeModels[$exercise['type']]->id,
                    'name' => $exercise['name'],
                    'description' => $exercise['description'],
                    'instructions' => $exercise['instructions'],
                    'safety_precautions' => $exercise['safety_precautions'],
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
