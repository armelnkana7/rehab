<?php

namespace App\Enums;

enum NyhaClass: string
{
    case ClassI = 'I';
    case ClassII = 'II';
    case ClassIII = 'III';
    case ClassIV = 'IV';

    public function label(): string
    {
        return match ($this) {
            self::ClassI => 'Classe I — Aucune limitation',
            self::ClassII => 'Classe II — Limitation légère',
            self::ClassIII => 'Classe III — Limitation marquée',
            self::ClassIV => 'Classe IV — Symptômes au repos',
        };
    }
}
