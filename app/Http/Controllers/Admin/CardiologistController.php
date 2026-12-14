<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\CardiologistProfile;
use App\Models\Establishment;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class CardiologistController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $cardiologists = CardiologistProfile::query()
            ->with(['user:id,name,first_name,last_name,email,phone,is_active', 'establishment:id,name'])
            ->withCount('patients')
            ->when($search !== '', function ($query) use ($search): void {
                $query->where('rpps_number', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"));
            })
            ->latest()
            ->paginate(12)
            ->withQueryString()
            ->through(fn (CardiologistProfile $profile): array => [
                'id' => $profile->id,
                'user_id' => $profile->user_id,
                'name' => $profile->user?->name ?? '—',
                'first_name' => $profile->user?->first_name ?? '',
                'last_name' => $profile->user?->last_name ?? '',
                'email' => $profile->user?->email ?? '',
                'phone' => $profile->user?->phone ?? '',
                'is_active' => (bool) $profile->user?->is_active,
                'title' => $profile->title,
                'rpps_number' => $profile->rpps_number,
                'specialty' => $profile->specialty,
                'max_patients' => $profile->max_patients,
                'patients_count' => $profile->patients_count,
                'establishment_id' => $profile->establishment_id,
                'establishment_name' => $profile->establishment?->name ?? 'Non rattaché',
            ]);

        return Inertia::render('Admin/Cardiologists/Index', [
            'cardiologists' => $cardiologists,
            'filters' => ['search' => $search],
            'establishments' => Establishment::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => ['required', 'string', Password::min(8)],
            'establishment_id' => ['nullable', 'exists:establishments,id'],
            'rpps_number' => ['nullable', 'string', 'max:50', Rule::unique('cardiologist_profiles', 'rpps_number')],
            'specialty' => ['required', 'string', 'max:120'],
            'max_patients' => ['required', 'integer', 'min:1', 'max:500'],
        ]);

        DB::transaction(function () use ($validated): void {
            $user = User::create([
                'name' => trim('Dr '.$validated['first_name'].' '.$validated['last_name']),
                'first_name' => $validated['first_name'],
                'last_name' => $validated['last_name'],
                'email' => strtolower($validated['email']),
                'phone' => $validated['phone'] ?? null,
                'password' => Hash::make($validated['password']),
                'email_verified_at' => now(),
                'is_active' => true,
            ]);

            $user->assignRole(UserRole::Cardiologist->value);

            CardiologistProfile::create([
                'user_id' => $user->id,
                'establishment_id' => $validated['establishment_id'] ?? null,
                'rpps_number' => $validated['rpps_number'] ?: null,
                'specialty' => $validated['specialty'],
                'max_patients' => $validated['max_patients'],
            ]);
        });

        return back()->with('success', 'Le profil cardiologue a été créé avec succès.');
    }

    public function update(Request $request, CardiologistProfile $cardiologist): RedirectResponse
    {
        $validated = $request->validate([
            'establishment_id' => ['nullable', 'exists:establishments,id'],
            'rpps_number' => ['nullable', 'string', 'max:50', Rule::unique('cardiologist_profiles', 'rpps_number')->ignore($cardiologist->id)],
            'specialty' => ['required', 'string', 'max:120'],
            'max_patients' => ['required', 'integer', 'min:1', 'max:500'],
        ]);

        $cardiologist->update([
            'establishment_id' => $validated['establishment_id'] ?? null,
            'rpps_number' => $validated['rpps_number'] ?: null,
            'specialty' => $validated['specialty'],
            'max_patients' => $validated['max_patients'],
        ]);

        return back()->with('success', 'Le profil cardiologue a été mis à jour.');
    }
}
