<?php

use App\Http\Controllers\Patient\AcceptabilitySurveyController;
use App\Http\Controllers\Patient\ConsentController;
use App\Http\Controllers\Patient\DailyTrackingController;
use App\Http\Controllers\Patient\DashboardController;
use App\Http\Controllers\Patient\EducationController;
use App\Http\Controllers\Patient\MedicalProfileController;
use App\Http\Controllers\Patient\MedicationLogController;
use App\Http\Controllers\Patient\MessageController;
use App\Http\Controllers\Patient\NotificationController;
use App\Http\Controllers\Patient\ProgramController;
use App\Http\Controllers\Patient\ProgressController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:patient'])
    ->prefix('patient')
    ->name('patient.')
    ->group(function (): void {
        Route::get('/consent', [ConsentController::class, 'show'])->name('consent.show');
        Route::post('/consent', [ConsentController::class, 'store'])->name('consent.store');

        Route::middleware(['patient.consent'])->group(function (): void {
            Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
            Route::get('/medical-profile', [MedicalProfileController::class, 'show'])->name('medical-profile');

            Route::get('/program', [ProgramController::class, 'index'])->name('program.index');
            Route::get('/program/sessions/{scheduledSession}', [ProgramController::class, 'showSession'])
                ->name('program.sessions.show');
            Route::post('/program/sessions/{scheduledSession}/complete', [ProgramController::class, 'completeSession'])
                ->name('program.sessions.complete');

            Route::get('/daily-tracking', [DailyTrackingController::class, 'index'])->name('daily-tracking.index');
            Route::post('/daily-tracking', [DailyTrackingController::class, 'store'])->name('daily-tracking.store');
            Route::post('/medications/{treatmentRecord}/toggle', [MedicationLogController::class, 'toggle'])
                ->name('medications.toggle');

            Route::get('/progress', [ProgressController::class, 'index'])->name('progress.index');

            Route::get('/messages', [MessageController::class, 'index'])->name('messages.index');
            Route::post('/messages', [MessageController::class, 'store'])->name('messages.store');

            Route::get('/acceptability', [AcceptabilitySurveyController::class, 'show'])->name('acceptability.show');
            Route::post('/acceptability', [AcceptabilitySurveyController::class, 'store'])->name('acceptability.store');

            Route::get('/nutrition-medications', [EducationController::class, 'nutrition'])->name('nutrition.show');
            Route::get('/exercises-library', [EducationController::class, 'exercises'])->name('exercises.index');

            Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
            Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead'])
                ->name('notifications.read-all');
        });
    });
