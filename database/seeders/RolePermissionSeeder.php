<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $permissions = [
            // Administration plateforme
            'users.view',
            'users.create',
            'users.update',
            'users.delete',
            'roles.manage',
            'establishments.manage',
            'settings.manage',
            'activity_logs.view',
            'statistics.view_global',

            // Cardiologue & suivi clinique
            'patients.view_assigned',
            'patients.view_any',
            'patients.create',
            'patients.update',
            'medical_records.view',
            'medical_records.update',
            'programs.view',
            'programs.manage',
            'alerts.view',
            'alerts.handle',
            'medical_notes.manage',
            'medical_documents.view',
            'medical_documents.upload',
            'medical_documents.delete',

            // Espace patient
            'patient.view_own_dashboard',
            'patient.view_own_medical_profile',
            'patient.view_own_program',
            'patient.complete_sessions',
            'patient.record_daily_metrics',
        ];

        foreach ($permissions as $permissionName) {
            Permission::findOrCreate($permissionName, 'web');
        }

        $superAdmin = Role::findOrCreate(UserRole::SuperAdmin->value, 'web');
        $superAdmin->syncPermissions($permissions);

        $admin = Role::findOrCreate(UserRole::Admin->value, 'web');
        $admin->syncPermissions([
            'users.view',
            'users.create',
            'users.update',
            'roles.manage',
            'establishments.manage',
            'settings.manage',
            'activity_logs.view',
            'statistics.view_global',
            'patients.view_any',
            'medical_documents.view',
        ]);

        $cardiologist = Role::findOrCreate(UserRole::Cardiologist->value, 'web');
        $cardiologist->syncPermissions([
            'patients.view_assigned',
            'patients.create',
            'patients.update',
            'medical_records.view',
            'medical_records.update',
            'programs.view',
            'programs.manage',
            'alerts.view',
            'alerts.handle',
            'medical_notes.manage',
            'medical_documents.view',
            'medical_documents.upload',
            'medical_documents.delete',
        ]);

        $patient = Role::findOrCreate(UserRole::Patient->value, 'web');
        $patient->syncPermissions([
            'patient.view_own_dashboard',
            'patient.view_own_medical_profile',
            'patient.view_own_program',
            'patient.complete_sessions',
            'patient.record_daily_metrics',
            'medical_documents.view',
        ]);
    }
}
