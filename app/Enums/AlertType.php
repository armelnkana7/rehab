<?php

namespace App\Enums;

enum AlertType: string
{
    case WeightGain = 'weight_gain';
    case BloodPressure = 'blood_pressure';
    case HeartRate = 'heart_rate';
    case CriticalSymptom = 'critical_symptom';
    case HighBorg = 'high_borg';
    case LowAdherence = 'low_adherence';
    case Manual = 'manual';

    public function label(): string
    {
        return match ($this) {
            self::WeightGain => 'Prise de poids rapide',
            self::BloodPressure => 'Pression artérielle anormale',
            self::HeartRate => 'Fréquence cardiaque anormale',
            self::CriticalSymptom => 'Symptôme critique',
            self::HighBorg => 'Effort excessif (Borg)',
            self::LowAdherence => 'Baisse d’observance',
            self::Manual => 'Signalement manuel',
        };
    }
}
