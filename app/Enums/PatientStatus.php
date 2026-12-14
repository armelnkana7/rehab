<?php

namespace App\Enums;

enum PatientStatus: string
{
    case Active = 'active';
    case Paused = 'paused';
    case Completed = 'completed';
    case Archived = 'archived';

    public function label(): string
    {
        return match ($this) {
            self::Active => 'Actif',
            self::Paused => 'En pause',
            self::Completed => 'Terminé',
            self::Archived => 'Archivé',
        };
    }
}
