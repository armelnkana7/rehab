<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exercise_types', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('icon', 60)->nullable();
            $table->string('color', 30)->nullable();
            $table->timestamps();
        });

        Schema::create('exercises', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('exercise_type_id')->constrained()->restrictOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->text('instructions');
            $table->text('safety_precautions')->nullable();
            $table->unsignedSmallInteger('default_duration_minutes')->default(15);
            $table->string('default_intensity', 30)->default('light');
            $table->string('illustration_url')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['exercise_type_id', 'is_active']);
        });

        Schema::create('rehabilitation_programs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('cardiologist_profile_id')->constrained()->restrictOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->text('objectives')->nullable();
            $table->unsignedSmallInteger('duration_weeks')->default(8);
            $table->unsignedTinyInteger('sessions_per_week')->default(3);
            $table->date('starts_at');
            $table->date('ends_at')->nullable();
            $table->string('status', 30)->default('active');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['patient_profile_id', 'status']);
            $table->index('cardiologist_profile_id');
        });

        Schema::create('rehabilitation_phases', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('rehabilitation_program_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('order')->default(1);
            $table->string('name');
            $table->text('description')->nullable();
            $table->unsignedSmallInteger('duration_weeks')->default(2);
            $table->unsignedTinyInteger('target_borg_min')->default(11);
            $table->unsignedTinyInteger('target_borg_max')->default(13);
            $table->string('target_intensity', 30)->default('light');
            $table->timestamps();

            $table->index(['rehabilitation_program_id', 'order']);
        });

        Schema::create('scheduled_sessions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('rehabilitation_program_id')->constrained()->cascadeOnDelete();
            $table->foreignId('rehabilitation_phase_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->date('scheduled_date');
            $table->time('scheduled_time')->nullable();
            $table->unsignedSmallInteger('estimated_duration_minutes')->default(30);
            $table->string('target_intensity', 30)->default('light');
            $table->text('instructions')->nullable();
            $table->string('status', 30)->default('scheduled');
            $table->timestamps();

            $table->index(['patient_profile_id', 'scheduled_date']);
            $table->index(['rehabilitation_program_id', 'status']);
        });

        Schema::create('scheduled_session_exercises', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('scheduled_session_id')->constrained()->cascadeOnDelete();
            $table->foreignId('exercise_id')->constrained()->restrictOnDelete();
            $table->unsignedSmallInteger('order')->default(1);
            $table->unsignedInteger('prescribed_duration_seconds')->default(600);
            $table->unsignedSmallInteger('prescribed_sets')->nullable();
            $table->unsignedSmallInteger('prescribed_reps')->nullable();
            $table->string('target_intensity', 30)->default('light');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['scheduled_session_id', 'order']);
        });

        Schema::create('exercise_sessions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('scheduled_session_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->timestamp('started_at');
            $table->timestamp('completed_at')->nullable();
            $table->unsignedInteger('actual_duration_seconds')->default(0);
            $table->unsignedTinyInteger('borg_score')->nullable();
            $table->string('perceived_difficulty', 30)->nullable();
            $table->text('difficulties_notes')->nullable();
            $table->text('patient_notes')->nullable();
            $table->unsignedSmallInteger('pre_session_hr')->nullable();
            $table->unsignedSmallInteger('post_session_hr')->nullable();
            $table->string('status', 30)->default('in_progress');
            $table->timestamps();

            $table->index(['patient_profile_id', 'started_at']);
            $table->index('status');
        });

        Schema::create('exercise_session_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('exercise_session_id')->constrained()->cascadeOnDelete();
            $table->foreignId('exercise_id')->constrained()->restrictOnDelete();
            $table->unsignedInteger('actual_duration_seconds')->default(0);
            $table->unsignedSmallInteger('completed_sets')->nullable();
            $table->unsignedSmallInteger('completed_reps')->nullable();
            $table->boolean('is_completed')->default(true);
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('exercise_session_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exercise_session_items');
        Schema::dropIfExists('exercise_sessions');
        Schema::dropIfExists('scheduled_session_exercises');
        Schema::dropIfExists('scheduled_sessions');
        Schema::dropIfExists('rehabilitation_phases');
        Schema::dropIfExists('rehabilitation_programs');
        Schema::dropIfExists('exercises');
        Schema::dropIfExists('exercise_types');
    }
};
