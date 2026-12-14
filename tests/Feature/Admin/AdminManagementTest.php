<?php

use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\PlatformSetting;
use App\Models\User;
use Database\Seeders\ClinicalCatalogSeeder;
use Database\Seeders\RolePermissionSeeder;

beforeEach(function (): void {
    $this->seed(RolePermissionSeeder::class);
    $this->seed(ClinicalCatalogSeeder::class);

    $this->admin = User::factory()->create([
        'is_active' => true,
        'email_verified_at' => now(),
    ]);
    $this->admin->assignRole(UserRole::SuperAdmin->value);
});

it('allows admin to access all administration pages', function (string $url): void {
    $this->actingAs($this->admin)
        ->get($url)
        ->assertOk();
})->with([
    '/admin/dashboard',
    '/admin/users',
    '/admin/roles',
    '/admin/cardiologists',
    '/admin/patients',
    '/admin/establishments',
    '/admin/documents',
    '/admin/activity-logs',
    '/admin/settings',
]);

it('allows admin to create an establishment and a cardiologist user', function (): void {
    $this->actingAs($this->admin)
        ->post('/admin/establishments', [
            'name' => 'Clinique Cardio Lyon',
            'code' => 'LYON-01',
            'city' => 'Lyon',
            'is_active' => true,
        ])
        ->assertRedirect();

    $establishment = Establishment::query()->where('code', 'LYON-01')->first();
    expect($establishment)->not->toBeNull();

    $this->actingAs($this->admin)
        ->post('/admin/cardiologists', [
            'first_name' => 'Sophie',
            'last_name' => 'Bernard',
            'email' => 'sophie.bernard@cardiorehab.fr',
            'password' => 'Password123!',
            'establishment_id' => $establishment->id,
            'rpps_number' => '10009998887',
            'specialty' => 'Cardiologie',
            'max_patients' => 60,
        ])
        ->assertRedirect();

    $cardioUser = User::query()->where('email', 'sophie.bernard@cardiorehab.fr')->first();
    expect($cardioUser)->not->toBeNull()
        ->and($cardioUser->hasRole(UserRole::Cardiologist->value))->toBeTrue()
        ->and($cardioUser->cardiologistProfile)->not->toBeNull();
});

it('allows admin to update global clinical threshold settings', function (): void {
    $this->actingAs($this->admin)
        ->put('/admin/settings', [
            'settings' => [
                ['key' => 'alert.systolic_bp_max', 'value' => '155'],
            ],
        ])
        ->assertRedirect();

    expect(PlatformSetting::getValue('alert.systolic_bp_max'))->toBe(155);
});
