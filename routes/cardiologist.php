<?php

use App\Http\Controllers\Cardiologist\AlertController;
use App\Http\Controllers\Cardiologist\DashboardController;
use App\Http\Controllers\Cardiologist\DocumentController;
use App\Http\Controllers\Cardiologist\MedicalRecordController;
use App\Http\Controllers\Cardiologist\MessageController;
use App\Http\Controllers\Cardiologist\NoteController;
use App\Http\Controllers\Cardiologist\NotificationController;
use App\Http\Controllers\Cardiologist\PatientController;
use App\Http\Controllers\Cardiologist\ProgramController;
use App\Http\Controllers\Cardiologist\ReportController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:cardiologist'])
    ->prefix('cardiologist')
    ->name('cardiologist.')
    ->group(function (): void {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        Route::get('/patients', [PatientController::class, 'index'])->name('patients.index');
        Route::post('/patients', [PatientController::class, 'store'])->name('patients.store');
        Route::get('/patients/{patient}', [PatientController::class, 'show'])->name('patients.show');
        Route::get('/patients/{patient}/report', [ReportController::class, 'show'])->name('patients.report');
        Route::post('/patients/{patient}/messages', [MessageController::class, 'store'])->name('patients.messages.store');
        Route::put('/patients/{patient}', [PatientController::class, 'update'])->name('patients.update');

        Route::put('/patients/{patient}/medical-record', [MedicalRecordController::class, 'update'])
            ->name('patients.medical-record.update');
        Route::post('/patients/{patient}/diagnoses', [MedicalRecordController::class, 'storeDiagnosis'])
            ->name('patients.diagnoses.store');
        Route::post('/patients/{patient}/treatments', [MedicalRecordController::class, 'storeTreatment'])
            ->name('patients.treatments.store');

        Route::post('/patients/{patient}/notes', [NoteController::class, 'store'])->name('patients.notes.store');
        Route::delete('/notes/{note}', [NoteController::class, 'destroy'])->name('notes.destroy');

        Route::post('/patients/{patient}/documents', [DocumentController::class, 'store'])
            ->name('patients.documents.store');
        Route::delete('/documents/{document}', [DocumentController::class, 'destroy'])
            ->name('documents.destroy');

        Route::get('/programs', [ProgramController::class, 'index'])->name('programs.index');
        Route::post('/programs', [ProgramController::class, 'store'])->name('programs.store');
        Route::patch('/programs/{program}/status', [ProgramController::class, 'updateStatus'])
            ->name('programs.status');

        Route::get('/alerts', [AlertController::class, 'index'])->name('alerts.index');
        Route::put('/alerts/{alert}', [AlertController::class, 'update'])->name('alerts.update');

        Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
        Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead'])
            ->name('notifications.read-all');
    });
