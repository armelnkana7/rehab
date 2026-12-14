<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('username', 80)->nullable()->unique()->after('name');
            $table->string('email')->nullable()->change();
            $table->string('phone_normalized', 30)->nullable()->index()->after('phone');
            $table->timestamp('consent_accepted_at')->nullable()->after('last_login_at');
        });

        Schema::create('messages', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sender_id')->constrained('users')->cascadeOnDelete();
            $table->text('body');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();

            $table->index(['patient_profile_id', 'created_at']);
        });

        Schema::create('medication_logs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('patient_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('treatment_record_id')->constrained()->cascadeOnDelete();
            $table->date('logged_date');
            $table->boolean('taken')->default(true);
            $table->timestamp('taken_at')->nullable();
            $table->timestamps();

            $table->unique(['patient_profile_id', 'treatment_record_id', 'logged_date'], 'med_logs_unique_day');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('medication_logs');
        Schema::dropIfExists('messages');

        Schema::table('users', function (Blueprint $table): void {
            $table->dropIndex(['phone_normalized']);
            $table->dropUnique(['username']);
            $table->dropColumn(['username', 'phone_normalized', 'consent_accepted_at']);
        });
    }
};
