<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $currentSessionId = $request->session()->getId();

        $sessions = config('session.driver') === 'database'
            ? DB::table('sessions')
                ->where('user_id', $user->id)
                ->orderByDesc('last_activity')
                ->get()
                ->map(fn (object $session): array => [
                    'id' => $session->id,
                    'ip_address' => $session->ip_address,
                    'user_agent' => $session->user_agent,
                    'is_current_device' => $session->id === $currentSessionId,
                    'last_active' => date('d/m/Y H:i', (int) $session->last_activity),
                ])
                ->values()
                ->all()
            : [];

        return Inertia::render('Profile/Settings', [
            'profile' => [
                'first_name' => $user->first_name,
                'last_name' => $user->last_name,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'phone' => $user->phone,
                'email_verified_at' => $user->email_verified_at?->toIso8601String(),
                'role' => $user->primaryRole()?->value,
                'role_label' => $user->primaryRole()?->label(),
                'two_factor_enabled' => $user->two_factor_secret !== null,
                'two_factor_confirmed' => $user->two_factor_confirmed_at !== null,
            ],
            'sessions' => $sessions,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'username' => ['nullable', 'string', 'max:80', Rule::unique('users', 'username')->ignore($user->id)],
            'email' => ['nullable', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id), 'required_without_all:username,phone'],
            'phone' => ['nullable', 'string', 'max:30'],
        ]);

        $nextEmail = ! empty($validated['email']) ? strtolower($validated['email']) : null;
        $emailChanged = $nextEmail !== ($user->email ? strtolower($user->email) : null);

        $user->forceFill([
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'name' => trim($validated['first_name'].' '.$validated['last_name']),
            'username' => $validated['username'] ?? null,
            'email' => $nextEmail,
            'phone' => $validated['phone'] ?? null,
            'email_verified_at' => $emailChanged ? null : $user->email_verified_at,
        ])->save();

        return back()->with('success', 'Vos informations personnelles ont été mises à jour.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);

        $request->user()->forceFill([
            'password' => Hash::make($validated['password']),
        ])->save();

        return back()->with('success', 'Votre mot de passe a été modifié avec succès.');
    }

    public function destroySession(Request $request, string $sessionId): RedirectResponse
    {
        if (config('session.driver') === 'database') {
            DB::table('sessions')
                ->where('id', $sessionId)
                ->where('user_id', $request->user()->id)
                ->where('id', '!=', $request->session()->getId())
                ->delete();
        }

        return back()->with('success', 'La session sélectionnée a été déconnectée.');
    }
}
