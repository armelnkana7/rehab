<?php

use App\Enums\UserRole;
use App\Models\CardiologistProfile;
use App\Models\PatientProfile;
use App\Models\User;
use Database\Seeders\ClinicalCatalogSeeder;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Support\Facades\Hash;

beforeEach(function (): void {
    $this->seed(RolePermissionSeeder::class);
    $this->seed(ClinicalCatalogSeeder::class);
});

it('redirects authenticated users to their role-specific dashboard', function (UserRole $role, string $expectedPath): void {
    $user = User::factory()->create([
        'password' => Hash::make('Password123!'),
        'is_active' => true,
        'email_verified_at' => now(),
    ]);
    $user->assignRole($role->value);

    $this->actingAs($user)
        ->get('/dashboard')
        ->assertRedirect($expectedPath);
})->with([
    'super admin' => [UserRole::SuperAdmin, '/admin/dashboard'],
    'admin' => [UserRole::Admin, '/admin/dashboard'],
    'cardiologist' => [UserRole::Cardiologist, '/cardiologist/dashboard'],
    'patient' => [UserRole::Patient, '/patient/dashboard'],
]);

it('renders a friendly Inertia page for a missing route', function (): void {
    $this->get('/route-introuvable')
        ->assertNotFound()
        ->assertInertia(fn($page) => $page
            ->component('Errors/HttpStatus')
            ->where('status', 404)
            ->where('authenticated', false));
});

it('blocks inactive accounts from logging in', function (): void {
    $user = User::factory()->create([
        'email' => 'inactive@cardiorehab.fr',
        'password' => Hash::make('Password123!'),
        'is_active' => false,
    ]);
    $user->assignRole(UserRole::Patient->value);

    $this->post('/login', [
        'email' => 'inactive@cardiorehab.fr',
        'password' => 'Password123!',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();
});

it('enforces controlled registration when public registration is disabled', function (): void {
    $this->post('/register', [
        'first_name' => 'Paul',
        'last_name' => 'Martin',
        'email' => 'paul.martin@example.fr',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
    ])->assertSessionHasErrors('email');

    expect(User::query()->where('email', 'paul.martin@example.fr')->exists())->toBeFalse();
});

it('forbids patients from accessing cardiologist or admin spaces', function (): void {
    $patient = User::factory()->create(['is_active' => true, 'email_verified_at' => now()]);
    $patient->assignRole(UserRole::Patient->value);
    PatientProfile::create(['user_id' => $patient->id]);

    $this->actingAs($patient)->get('/patient/dashboard')->assertOk();
    $this->actingAs($patient)->get('/cardiologist/dashboard')->assertForbidden();
    $this->actingAs($patient)->get('/admin/dashboard')->assertForbidden();
});

it('forbids cardiologists from accessing admin or patient spaces', function (): void {
    $cardiologist = User::factory()->create(['is_active' => true, 'email_verified_at' => now()]);
    $cardiologist->assignRole(UserRole::Cardiologist->value);
    CardiologistProfile::create(['user_id' => $cardiologist->id]);

    $this->actingAs($cardiologist)->get('/cardiologist/dashboard')->assertOk();
    $this->actingAs($cardiologist)->get('/admin/dashboard')->assertForbidden();
    $this->actingAs($cardiologist)->get('/patient/dashboard')->assertForbidden();
});
