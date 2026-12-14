<?php

namespace App\Enums;

enum AlertStatus: string
{
    case Open = 'open';
    case Acknowledged = 'acknowledged';
    case InProgress = 'in_progress';
    case Resolved = 'resolved';

    public function label(): string
    {
        return match ($this) {
            self::Open => 'Ouverte',
            self::Acknowledged => 'Prise en compte',
            self::InProgress => 'En cours de traitement',
            self::Resolved => 'Résolue',
        };
    }
}
