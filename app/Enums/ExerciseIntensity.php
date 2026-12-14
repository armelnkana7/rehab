<?php

namespace App\Enums;

enum ExerciseIntensity: string
{
    case VeryLight = 'very_light';
    case Light = 'light';
    case Moderate = 'moderate';
    case Vigorous = 'vigorous';

    public function label(): string
    {
        return match ($this) {
            self::VeryLight => 'Très légère',
            self::Light => 'Légère',
            self::Moderate => 'Modérée',
            self::Vigorous => 'Soutenue',
        };
    }
}
