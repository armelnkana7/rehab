<?php

namespace App\Enums;

enum VitalSignContext: string
{
    case Resting = 'resting';
    case PreSession = 'pre_session';
    case PostSession = 'post_session';
    case Alert = 'alert';

    public function label(): string
    {
        return match ($this) {
            self::Resting => 'Au repos',
            self::PreSession => 'Avant séance',
            self::PostSession => 'Après séance',
            self::Alert => 'Lors d’une alerte',
        };
    }
}
