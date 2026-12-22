<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SecureDocumentController;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

Route::get('/', function (): Response {
    return Inertia::render('Welcome');
})->name('home');

Route::post('/locale', function (Request $request): RedirectResponse {
    $validated = $request->validate([
        'locale' => ['required', 'in:fr,en'],
    ]);
    $request->session()->put('app_locale', $validated['locale']);

    if ($request->user()) {
        $request->user()->forceFill(['locale' => $validated['locale']])->saveQuietly();
    }

    return back();
})->name('locale.update');

Route::middleware(['auth', 'verified'])->group(function (): void {
    Route::get('/dashboard', function (Request $request): RedirectResponse {
        return redirect($request->user()->dashboardPath());
    })->name('dashboard');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::put('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::put('/profile/password', [ProfileController::class, 'updatePassword'])->name('profile.password');
    Route::delete('/profile/sessions/{sessionId}', [ProfileController::class, 'destroySession'])
        ->name('profile.sessions.destroy');
});

Route::middleware(['auth', 'signed'])->group(function (): void {
    Route::get('/documents/{medicalDocument}/download', [SecureDocumentController::class, 'download'])
        ->name('documents.download');
});

require __DIR__.'/admin.php';
require __DIR__.'/cardiologist.php';
require __DIR__.'/patient.php';
