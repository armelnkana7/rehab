<?php

namespace App\Enums;

enum OperationalLevel: string
{
    case Green = 'green';
    case Orange = 'orange';
    case Red = 'red';

    public function label(): string
    {
        return match ($this) {
            self::Green => 'Vert — Bien tolérée',
            self::Orange => 'Orange — À réévaluer',
            self::Red => 'Rouge — Signe d’alerte',
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::Green => 'success',
            self::Orange => 'warning',
            self::Red => 'danger',
        };
    }
}
