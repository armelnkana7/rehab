<?php

namespace App\Enums;

enum MedicalNoteCategory: string
{
    case Clinical = 'clinical';
    case Recommendation = 'recommendation';
    case FollowUp = 'follow_up';
    case AlertResponse = 'alert_response';

    public function label(): string
    {
        return match ($this) {
            self::Clinical => 'Note clinique',
            self::Recommendation => 'Recommandation patient',
            self::FollowUp => 'Suivi téléconsultation',
            self::AlertResponse => 'Réponse à une alerte',
        };
    }
}
