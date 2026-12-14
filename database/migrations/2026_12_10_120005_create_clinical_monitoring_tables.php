<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('daily_health_metrics', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->date('recorded_date');
            $table->decimal('weight_kg', 5, 2)->nullable();
            $table->unsignedTinyInteger('fatigue_level')->nullable();
            $table->unsignedTinyInteger('dyspnea_level')->nullable();
            $table->boolean('edema_present')->default(false);
            $table->boolean('medication_taken')->default(true);
            $table->text('observations')->nullable();
            $table->timestamps();

            $table->unique(['patient_profile_id', 'recorded_date']);
        });

        Schema::create('vital_signs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('daily_health_metric_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('exercise_session_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamp('recorded_at');
            $table->unsignedSmallInteger('heart_rate_bpm')->nullable();
            $table->unsignedSmallInteger('systolic_bp')->nullable();
            $table->unsignedSmallInteger('diastolic_bp')->nullable();
            $table->unsignedTinyInteger('oxygen_saturation')->nullable();
            $table->string('context', 30)->default('resting');
            $table->timestamps();

            $table->index(['patient_profile_id', 'recorded_at']);
        });

        Schema::create('symptoms', function (Blueprint $table): void {
            $table->id();
            $table->string('code', 60)->unique();
            $table->string('name');
            $table->text('description')->nullable();
            $table->boolean('is_critical_by_default')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index('is_active');
        });

        Schema::create('symptom_logs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('symptom_id')->constrained()->restrictOnDelete();
            $table->foreignId('daily_health_metric_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('exercise_session_id')->nullable()->constrained()->nullOnDelete();
            $table->string('severity', 20)->default('mild');
            $table->timestamp('occurred_at');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['patient_profile_id', 'occurred_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('symptom_logs');
        Schema::dropIfExists('symptoms');
        Schema::dropIfExists('vital_signs');
        Schema::dropIfExists('daily_health_metrics');
    }
};
