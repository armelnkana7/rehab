<?php

namespace App\Enums;

enum MedicalDocumentCategory: string
{
    case Ecg = 'ecg';
    case Echocardiography = 'echocardiography';
    case LabReport = 'lab_report';
    case Prescription = 'prescription';
    case DischargeSummary = 'discharge_summary';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Ecg => 'Électrocardiogramme (ECG)',
            self::Echocardiography => 'Échocardiographie',
            self::LabReport => 'Bilan biologique',
            self::Prescription => 'Ordonnance',
            self::DischargeSummary => 'Compte-rendu d’hospitalisation',
            self::Other => 'Autre document',
        };
    }
}
