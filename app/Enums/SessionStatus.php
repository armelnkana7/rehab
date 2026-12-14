<?php

namespace App\Enums;

enum SessionStatus: string
{
    case Scheduled = 'scheduled';
    case InProgress = 'in_progress';
    case Completed = 'completed';
    case Missed = 'missed';
    case Skipped = 'skipped';
    case Aborted = 'aborted';

    public function label(): string
    {
        return match ($this) {
            self::Scheduled => 'Planifiée',
            self::InProgress => 'En cours',
            self::Completed => 'Terminée',
            self::Missed => 'Manquée',
            self::Skipped => 'Reportée',
            self::Aborted => 'Interrompue',
        };
    }
}
