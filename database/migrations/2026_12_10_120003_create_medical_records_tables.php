<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('medical_records', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('heart_failure_type', 20)->nullable();
            $table->decimal('lvef_percentage', 4, 1)->nullable();
            $table->string('nyha_class', 10)->nullable();
            $table->unsignedSmallInteger('resting_hr_target_min')->nullable();
            $table->unsignedSmallInteger('resting_hr_target_max')->nullable();
            $table->unsignedSmallInteger('exercise_hr_max')->nullable();
            $table->text('medical_history')->nullable();
            $table->text('surgical_history')->nullable();
            $table->text('allergies')->nullable();
            $table->text('risk_factors')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('nyha_class');
        });

        Schema::create('diagnoses', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('medical_record_id')->constrained()->cascadeOnDelete();
            $table->string('icd10_code', 20)->nullable();
            $table->string('title');
            $table->text('description')->nullable();
            $table->date('diagnosed_at')->nullable();
            $table->boolean('is_primary')->default(false);
            $table->string('status', 30)->default('active');
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['medical_record_id', 'status']);
        });

        Schema::create('treatment_records', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('medical_record_id')->constrained()->cascadeOnDelete();
            $table->string('medication_name');
            $table->string('dosage', 100);
            $table->string('frequency', 120);
            $table->string('route', 60)->default('Voie orale');
            $table->text('instructions')->nullable();
            $table->date('started_at')->nullable();
            $table->date('ended_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->foreignId('prescribed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['medical_record_id', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('treatment_records');
        Schema::dropIfExists('diagnoses');
        Schema::dropIfExists('medical_records');
    }
};
