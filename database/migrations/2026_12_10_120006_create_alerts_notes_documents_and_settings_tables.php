<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('patient_alerts', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('cardiologist_profile_id')->nullable()->constrained()->nullOnDelete();
            $table->nullableMorphs('triggered_by');
            $table->string('type', 40);
            $table->string('priority', 20)->default('medium');
            $table->string('title');
            $table->text('message');
            $table->string('status', 30)->default('open');
            $table->text('cardiologist_comment')->nullable();
            $table->text('action_taken')->nullable();
            $table->foreignId('resolved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();

            $table->index(['cardiologist_profile_id', 'status', 'priority'], 'alerts_cardio_status_priority_idx');
            $table->index(['patient_profile_id', 'created_at']);
        });

        Schema::create('medical_notes', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('author_id')->constrained('users')->restrictOnDelete();
            $table->string('title');
            $table->text('content');
            $table->string('category', 30)->default('clinical');
            $table->boolean('is_visible_to_patient')->default(false);
            $table->timestamps();
            $table->softDeletes();

            $table->index(['patient_profile_id', 'is_visible_to_patient', 'created_at'], 'notes_patient_visibility_idx');
        });

        Schema::create('medical_documents', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('uploaded_by')->constrained('users')->restrictOnDelete();
            $table->string('title');
            $table->string('category', 40)->default('other');
            $table->date('document_date')->nullable();
            $table->text('notes')->nullable();
            $table->boolean('is_visible_to_patient')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->index(['patient_profile_id', 'category']);
        });

        Schema::create('notifications', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('type');
            $table->morphs('notifiable');
            $table->text('data');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });

        Schema::create('platform_settings', function (Blueprint $table): void {
            $table->id();
            $table->string('key', 100)->unique();
            $table->text('value')->nullable();
            $table->string('group', 60)->default('general');
            $table->string('type', 30)->default('string');
            $table->string('description')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['group', 'key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('platform_settings');
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('medical_documents');
        Schema::dropIfExists('medical_notes');
        Schema::dropIfExists('patient_alerts');
    }
};
