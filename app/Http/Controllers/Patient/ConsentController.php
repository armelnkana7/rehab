<?php

namespace App\Http\Controllers\Patient;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ConsentController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        if ($request->user()->consent_accepted_at !== null) {
            return redirect('/patient/dashboard');
        }

        return Inertia::render('Patient/Consent');
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'accepted' => ['required', 'accepted'],
        ]);

        $user = $request->user();
        $user->forceFill(['consent_accepted_at' => now()])->save();

        activity('medical_consent')
            ->causedBy($user)
            ->performedOn($user)
            ->withProperties(['ip' => $request->ip()])
            ->log('Consentement au télésuivi médical accepté');

        return redirect('/patient/dashboard')
            ->with('success', 'Merci, votre consentement a bien été enregistré.');
    }
}
