<?php

use App\Http\Controllers\Admin\ActivityLogController;
use App\Http\Controllers\Admin\CardiologistController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\DocumentResourceController;
use App\Http\Controllers\Admin\EstablishmentController;
use App\Http\Controllers\Admin\PatientController;
use App\Http\Controllers\Admin\RoleController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Admin\UserController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:super_admin|admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function (): void {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        Route::get('/users', [UserController::class, 'index'])->name('users.index');
        Route::post('/users', [UserController::class, 'store'])->name('users.store');
        Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');

        Route::get('/roles', [RoleController::class, 'index'])->name('roles.index');
        Route::put('/roles/{role}', [RoleController::class, 'update'])->name('roles.update');

        Route::get('/cardiologists', [CardiologistController::class, 'index'])->name('cardiologists.index');
        Route::post('/cardiologists', [CardiologistController::class, 'store'])->name('cardiologists.store');
        Route::put('/cardiologists/{cardiologist}', [CardiologistController::class, 'update'])->name('cardiologists.update');

        Route::get('/patients', [PatientController::class, 'index'])->name('patients.index');
        Route::put('/patients/{patient}', [PatientController::class, 'update'])->name('patients.update');

        Route::get('/establishments', [EstablishmentController::class, 'index'])->name('establishments.index');
        Route::post('/establishments', [EstablishmentController::class, 'store'])->name('establishments.store');
        Route::put('/establishments/{establishment}', [EstablishmentController::class, 'update'])->name('establishments.update');
        Route::delete('/establishments/{establishment}', [EstablishmentController::class, 'destroy'])->name('establishments.destroy');

        Route::get('/documents', [DocumentResourceController::class, 'index'])->name('documents.index');
        Route::post('/documents/exercises', [DocumentResourceController::class, 'storeExercise'])->name('documents.exercises.store');
        Route::patch('/documents/exercises/{exercise}/toggle', [DocumentResourceController::class, 'toggleExercise'])->name('documents.exercises.toggle');

        Route::get('/activity-logs', [ActivityLogController::class, 'index'])->name('activity-logs.index');

        Route::get('/settings', [SettingController::class, 'index'])->name('settings.index');
        Route::put('/settings', [SettingController::class, 'update'])->name('settings.update');
    });
