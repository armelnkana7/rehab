<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clinical_evaluations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->string('timepoint', 10); // S0, S2, S6, S12
            $table->date('evaluated_at');
            $table->string('nyha_class', 10)->nullable();
            $table->decimal('weight_kg', 5, 2)->nullable();
            $table->unsignedSmallInteger('systolic_bp')->nullable();
            $table->unsignedSmallInteger('diastolic_bp')->nullable();
            $table->unsignedSmallInteger('heart_rate_bpm')->nullable();
            $table->unsignedSmallInteger('six_mwt_distance_m')->nullable();
            $table->decimal('kccq_score', 5, 2)->nullable();
            $table->unsignedTinyInteger('borg_score')->nullable();
            $table->string('phase_decision', 30)->nullable(); // advance, maintain, suspend
            $table->text('notes')->nullable();
            $table->foreignId('evaluated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['patient_profile_id', 'timepoint']);
        });

        Schema::create('weekly_reviews', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('week_number'); // 1..12
            $table->date('reviewed_at');
            $table->unsignedTinyInteger('adherence_percentage')->nullable();
            $table->string('tolerance_level', 16)->default('green'); // green, orange, red
            $table->string('decision', 30); // maintain, modify, in_person_visit, suspend
            $table->text('clinical_rationale');
            $table->text('prescription_changes')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['patient_profile_id', 'week_number']);
        });

        Schema::create('acceptability_surveys', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->unique()->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('ease_of_use'); // 1..5
            $table->unsignedTinyInteger('clarity_of_instructions'); // 1..5
            $table->unsignedTinyInteger('exercise_accessibility'); // 1..5
            $table->unsignedTinyInteger('overall_satisfaction'); // 1..5
            $table->unsignedTinyInteger('perceived_usefulness'); // 1..5
            $table->boolean('would_continue')->default(true);
            $table->text('technical_difficulties')->nullable();
            $table->text('comments')->nullable();
            $table->timestamp('submitted_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('acceptability_surveys');
        Schema::dropIfExists('weekly_reviews');
        Schema::dropIfExists('clinical_evaluations');
    }
};
