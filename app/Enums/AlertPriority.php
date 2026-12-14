<?php

namespace App\Enums;

enum AlertPriority: string
{
    case Low = 'low';
    case Medium = 'medium';
    case High = 'high';
    case Critical = 'critical';

    public function label(): string
    {
        return match ($this) {
            self::Low => 'Faible',
            self::Medium => 'Modérée',
            self::High => 'Élevée',
            self::Critical => 'Critique',
        };
    }
}
