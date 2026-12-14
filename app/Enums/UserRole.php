<?php

namespace App\Enums;

enum UserRole: string
{
    case SuperAdmin = 'super_admin';
    case Admin = 'admin';
    case Cardiologist = 'cardiologist';
    case Patient = 'patient';

    public function label(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Super Administrateur',
            self::Admin => 'Administrateur',
            self::Cardiologist => 'Cardiologue',
            self::Patient => 'Patient',
        };
    }

    public function dashboardRoute(): string
    {
        return match ($this) {
            self::SuperAdmin, self::Admin => '/admin/dashboard',
            self::Cardiologist => '/cardiologist/dashboard',
            self::Patient => '/patient/dashboard',
        };
    }
}
