<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('locale', 5)->default('fr')->after('is_active');
        });

        Schema::table('patient_profiles', function (Blueprint $table): void {
            $table->string('study_site', 20)->nullable()->after('participant_code'); // HGY, HCY, CHUY
            $table->decimal('distance_km', 6, 1)->nullable()->after('address');
            $table->unsignedSmallInteger('travel_time_minutes')->nullable()->after('distance_km');
            $table->string('phone_type', 40)->nullable()->after('travel_time_minutes');
            $table->string('internet_access', 40)->nullable()->after('phone_type');
            $table->string('app_usage_mode', 40)->nullable()->after('internet_access');
            $table->string('health_coverage', 60)->nullable()->after('app_usage_mode');
            $table->date('consent_signed_at')->nullable()->after('enrollment_date');
            $table->date('app_training_date')->nullable()->after('consent_signed_at');
            $table->string('trained_by', 100)->nullable()->after('app_training_date');
            $table->boolean('study_completed_s12')->default(false)->after('status');
            $table->date('study_exit_date')->nullable()->after('study_completed_s12');
            $table->boolean('early_exit')->default(false)->after('study_exit_date');
            $table->string('exit_reason', 120)->nullable()->after('early_exit');
            $table->boolean('protocol_deviation')->default(false)->after('exit_reason');
            $table->text('protocol_deviation_details')->nullable()->after('protocol_deviation');
        });

        Schema::table('medical_records', function (Blueprint $table): void {
            $table->string('hf_phenotype', 30)->nullable()->after('heart_failure_type');
            $table->string('cardiac_rhythm', 40)->nullable()->after('nyha_class');
            $table->string('implanted_device', 40)->nullable()->after('cardiac_rhythm');
            $table->decimal('creatinine', 8, 2)->nullable()->after('nt_pro_bnp');
            $table->decimal('egfr', 6, 2)->nullable()->after('creatinine');
            $table->decimal('hemoglobin', 5, 2)->nullable()->after('egfr');
            $table->decimal('ferritin', 8, 2)->nullable()->after('hemoglobin');
            $table->decimal('potassium', 4, 2)->nullable()->after('ferritin');
            $table->decimal('sodium', 5, 2)->nullable()->after('potassium');
            $table->json('comorbidities')->nullable()->after('risk_factors');
        });

        Schema::table('clinical_evaluations', function (Blueprint $table): void {
            $table->unsignedSmallInteger('track_length_m')->nullable()->after('six_mwt_distance_m');
            $table->string('evaluator_initials', 20)->nullable()->after('track_length_m');
            $table->string('bp_before', 20)->nullable()->after('evaluator_initials');
            $table->string('bp_after', 20)->nullable()->after('bp_before');
            $table->unsignedSmallInteger('hr_before')->nullable()->after('bp_after');
            $table->unsignedSmallInteger('hr_after')->nullable()->after('hr_before');
            $table->unsignedTinyInteger('spo2_before')->nullable()->after('hr_after');
            $table->unsignedTinyInteger('spo2_after')->nullable()->after('spo2_before');
            $table->unsignedTinyInteger('borg_dyspnea_before')->nullable()->after('spo2_after');
            $table->unsignedTinyInteger('borg_dyspnea_after')->nullable()->after('borg_dyspnea_before');
            $table->unsignedTinyInteger('borg_fatigue_before')->nullable()->after('borg_dyspnea_after');
            $table->unsignedTinyInteger('borg_fatigue_after')->nullable()->after('borg_fatigue_before');
            $table->unsignedTinyInteger('stops_count')->nullable()->after('borg_fatigue_after');
            $table->unsignedSmallInteger('stops_duration_s')->nullable()->after('stops_count');
            $table->boolean('test_interrupted')->default(false)->after('stops_duration_s');
            $table->string('interruption_reason')->nullable()->after('test_interrupted');
            $table->decimal('kccq_physical', 5, 2)->nullable()->after('kccq_score');
            $table->decimal('kccq_symptoms', 5, 2)->nullable()->after('kccq_physical');
            $table->decimal('kccq_qol', 5, 2)->nullable()->after('kccq_symptoms');
            $table->decimal('kccq_social', 5, 2)->nullable()->after('kccq_qol');
            $table->boolean('kccq_completed')->default(true)->after('kccq_social');
        });

        Schema::table('acceptability_surveys', function (Blueprint $table): void {
            $table->unsignedTinyInteger('media_clarity')->default(5)->after('clarity_of_instructions');
            $table->unsignedTinyInteger('felt_safe')->default(5)->after('media_clarity');
            $table->unsignedTinyInteger('daily_life_fit')->default(5)->after('perceived_usefulness');
            $table->unsignedTinyInteger('would_recommend')->default(5)->after('would_continue');
            $table->text('facilitators')->nullable()->after('technical_difficulties');
        });

        Schema::create('screening_logs', function (Blueprint $table): void {
            $table->id();
            $table->string('site', 20); // HGY, HCY, CHUY
            $table->string('screening_number', 30);
            $table->date('screened_at');
            $table->boolean('is_eligible')->default(false);
            $table->boolean('is_solicited')->default(false);
            $table->boolean('is_accepted')->default(false);
            $table->foreignId('patient_profile_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedTinyInteger('non_inclusion_reason')->nullable(); // 1..8
            $table->text('observations')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['site', 'screening_number']);
        });

        Schema::create('adverse_events', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->date('occurred_at');
            $table->text('description');
            $table->boolean('during_session')->default(false);
            $table->boolean('is_serious')->default(false);
            $table->unsignedTinyInteger('program_relation')->default(5); // 1..5
            $table->string('action_taken', 120);
            $table->string('outcome', 120);
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('technical_difficulties', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->date('occurred_at');
            $table->unsignedTinyInteger('week_number');
            $table->text('description');
            $table->string('type', 5); // T, O, P, A
            $table->text('solution')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('technical_difficulties');
        Schema::dropIfExists('adverse_events');
        Schema::dropIfExists('screening_logs');

        Schema::table('acceptability_surveys', function (Blueprint $table): void {
            $table->dropColumn(['media_clarity', 'felt_safe', 'daily_life_fit', 'would_recommend', 'facilitators']);
        });

        Schema::table('clinical_evaluations', function (Blueprint $table): void {
            $table->dropColumn([
                'track_length_m', 'evaluator_initials', 'bp_before', 'bp_after',
                'hr_before', 'hr_after', 'spo2_before', 'spo2_after',
                'borg_dyspnea_before', 'borg_dyspnea_after', 'borg_fatigue_before', 'borg_fatigue_after',
                'stops_count', 'stops_duration_s', 'test_interrupted', 'interruption_reason',
                'kccq_physical', 'kccq_symptoms', 'kccq_qol', 'kccq_social', 'kccq_completed',
            ]);
        });

        Schema::table('medical_records', function (Blueprint $table): void {
            $table->dropColumn([
                'hf_phenotype', 'cardiac_rhythm', 'implanted_device',
                'creatinine', 'egfr', 'hemoglobin', 'ferritin', 'potassium', 'sodium', 'comorbidities',
            ]);
        });

        Schema::table('patient_profiles', function (Blueprint $table): void {
            $table->dropColumn([
                'study_site', 'distance_km', 'travel_time_minutes', 'phone_type',
                'internet_access', 'app_usage_mode', 'health_coverage', 'consent_signed_at',
                'app_training_date', 'trained_by', 'study_completed_s12', 'study_exit_date',
                'early_exit', 'exit_reason', 'protocol_deviation', 'protocol_deviation_details',
            ]);
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn('locale');
        });
    }
};
