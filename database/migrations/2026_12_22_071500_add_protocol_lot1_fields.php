<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('patient_profiles', function (Blueprint $table): void {
            $table->string('participant_code', 30)->nullable()->unique()->after('id');
            $table->string('marital_status', 60)->nullable()->after('gender');
            $table->string('education_level', 80)->nullable()->after('marital_status');
            $table->string('occupation', 120)->nullable()->after('education_level');
        });

        Schema::table('medical_records', function (Blueprint $table): void {
            $table->string('hf_etiology', 180)->nullable()->after('heart_failure_type');
            $table->unsignedSmallInteger('hf_duration_months')->nullable()->after('hf_etiology');
            $table->decimal('nt_pro_bnp', 10, 2)->nullable()->after('lvef_percentage');
            $table->unsignedTinyInteger('prior_decompensations_count')->nullable()->after('nyha_class');
        });

        Schema::table('exercises', function (Blueprint $table): void {
            $table->text('objective')->nullable()->after('description');
            $table->text('indications')->nullable()->after('objective');
            $table->string('equipment_needed', 255)->nullable()->after('safety_precautions');
            $table->text('progression_notes')->nullable()->after('equipment_needed');
            $table->string('video_url', 500)->nullable()->after('illustration_url');
        });

        Schema::table('rehabilitation_programs', function (Blueprint $table): void {
            $table->unsignedTinyInteger('current_phase_number')->default(1)->after('sessions_per_week');
        });

        Schema::table('exercise_sessions', function (Blueprint $table): void {
            $table->string('operational_level', 16)->default('green')->after('perceived_difficulty');
            $table->index('operational_level');
        });

        Schema::table('patient_alerts', function (Blueprint $table): void {
            $table->string('operational_level', 16)->default('orange')->after('priority');
            $table->index('operational_level');
        });
    }

    public function down(): void
    {
        Schema::table('patient_alerts', function (Blueprint $table): void {
            $table->dropIndex(['operational_level']);
            $table->dropColumn('operational_level');
        });

        Schema::table('exercise_sessions', function (Blueprint $table): void {
            $table->dropIndex(['operational_level']);
            $table->dropColumn('operational_level');
        });

        Schema::table('rehabilitation_programs', function (Blueprint $table): void {
            $table->dropColumn('current_phase_number');
        });

        Schema::table('exercises', function (Blueprint $table): void {
            $table->dropColumn(['objective', 'indications', 'equipment_needed', 'progression_notes', 'video_url']);
        });

        Schema::table('medical_records', function (Blueprint $table): void {
            $table->dropColumn(['hf_etiology', 'hf_duration_months', 'nt_pro_bnp', 'prior_decompensations_count']);
        });

        Schema::table('patient_profiles', function (Blueprint $table): void {
            $table->dropUnique(['participant_code']);
            $table->dropColumn(['participant_code', 'marital_status', 'education_level', 'occupation']);
        });
    }
};
