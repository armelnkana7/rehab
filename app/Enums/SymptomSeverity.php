<?php

namespace App\Enums;

enum SymptomSeverity: string
{
    case Mild = 'mild';
    case Moderate = 'moderate';
    case Severe = 'severe';

    public function label(): string
    {
        return match ($this) {
            self::Mild => 'Légère',
            self::Moderate => 'Modérée',
            self::Severe => 'Sévère',
        };
    }
}
