<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PatientStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\CardiologistProfile;
use App\Models\Establishment;
use App\Models\MedicalRecord;
use App\Models\PatientProfile;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $roleFilter = (string) $request->query('role', '');
        $statusFilter = (string) $request->query('status', '');

        $users = User::query()
            ->with('roles:id,name')
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($sub) use ($search): void {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->when($roleFilter !== '' && $roleFilter !== 'all', function ($query) use ($roleFilter): void {
                $query->role($roleFilter);
            })
            ->when($statusFilter === 'active', fn ($q) => $q->where('is_active', true))
            ->when($statusFilter === 'inactive', fn ($q) => $q->where('is_active', false))
            ->latest()
            ->paginate(12)
            ->withQueryString()
            ->through(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'first_name' => $user->first_name,
                'last_name' => $user->last_name,
                'email' => $user->email,
                'phone' => $user->phone,
                'is_active' => $user->is_active,
                'role' => $user->primaryRole()?->value ?? '',
                'role_label' => $user->primaryRole()?->label() ?? 'Aucun',
                'last_login_at' => $user->last_login_at?->format('d/m/Y H:i'),
                'created_at' => $user->created_at?->format('d/m/Y'),
            ]);

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'filters' => [
                'search' => $search,
                'role' => $roleFilter ?: 'all',
                'status' => $statusFilter ?: 'all',
            ],
            'roles' => Role::query()->orderBy('name')->get(['id', 'name'])->map(fn (Role $role): array => [
                'value' => $role->name,
                'label' => UserRole::tryFrom($role->name)?->label() ?? $role->name,
            ])->all(),
            'establishments' => Establishment::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => ['required', 'string', Password::min(8)],
            'role' => ['required', Rule::in(array_column(UserRole::cases(), 'value'))],
            'establishment_id' => ['nullable', 'exists:establishments,id'],
            'is_active' => ['boolean'],
        ]);

        DB::transaction(function () use ($validated): void {
            $user = User::create([
                'name' => trim($validated['first_name'].' '.$validated['last_name']),
                'first_name' => $validated['first_name'],
                'last_name' => $validated['last_name'],
                'email' => strtolower($validated['email']),
                'phone' => $validated['phone'] ?? null,
                'password' => Hash::make($validated['password']),
                'email_verified_at' => now(),
                'is_active' => $validated['is_active'] ?? true,
            ]);

            $user->syncRoles([$validated['role']]);

            if ($validated['role'] === UserRole::Cardiologist->value) {
                CardiologistProfile::create([
                    'user_id' => $user->id,
                    'establishment_id' => $validated['establishment_id'] ?? null,
                ]);
            }

            if ($validated['role'] === UserRole::Patient->value) {
                $profile = PatientProfile::create([
                    'user_id' => $user->id,
                    'establishment_id' => $validated['establishment_id'] ?? null,
                    'enrollment_date' => now()->toDateString(),
                    'status' => PatientStatus::Active,
                ]);
                MedicalRecord::create(['patient_profile_id' => $profile->id]);
            }
        });

        return back()->with('success', 'L’utilisateur a été créé avec succès.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:30'],
            'role' => ['required', Rule::in(array_column(UserRole::cases(), 'value'))],
            'is_active' => ['boolean'],
        ]);

        if ($user->id === $request->user()->id && ! ($validated['is_active'] ?? true)) {
            return back()->with('error', 'Vous ne pouvez pas désactiver votre propre compte.');
        }

        $user->update([
            'name' => trim($validated['first_name'].' '.$validated['last_name']),
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'email' => strtolower($validated['email']),
            'phone' => $validated['phone'] ?? null,
            'is_active' => $validated['is_active'] ?? $user->is_active,
        ]);

        $user->syncRoles([$validated['role']]);

        return back()->with('success', 'L’utilisateur a été mis à jour.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($user->id === $request->user()->id) {
            return back()->with('error', 'Vous ne pouvez pas supprimer votre propre compte.');
        }

        $user->delete();

        return back()->with('success', 'L’utilisateur a été archivé.');
    }
}
