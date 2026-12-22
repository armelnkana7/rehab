<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('patient_profiles', function (Blueprint $table): void {
            $table->string('initials_code', 20)->nullable()->after('participant_code');
            $table->string('ethnic_origin', 80)->nullable()->after('education_level');
        });

        Schema::table('exercise_sessions', function (Blueprint $table): void {
            $table->unsignedSmallInteger('post_session_systolic_bp')->nullable()->after('post_session_hr');
            $table->unsignedSmallInteger('post_session_diastolic_bp')->nullable()->after('post_session_systolic_bp');
        });
    }

    public function down(): void
    {
        Schema::table('exercise_sessions', function (Blueprint $table): void {
            $table->dropColumn(['post_session_systolic_bp', 'post_session_diastolic_bp']);
        });

        Schema::table('patient_profiles', function (Blueprint $table): void {
            $table->dropColumn(['initials_code', 'ethnic_origin']);
        });
    }
};
