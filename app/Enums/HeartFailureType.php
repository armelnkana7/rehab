<?php

namespace App\Enums;

enum HeartFailureType: string
{
    case HfRef = 'HFrEF';
    case HfMref = 'HFmrEF';
    case HfPef = 'HFpEF';

    public function label(): string
    {
        return match ($this) {
            self::HfRef => 'IC à FEVG réduite (HFrEF ≤ 40%)',
            self::HfMref => 'IC à FEVG modérément réduite (HFmrEF 41-49%)',
            self::HfPef => 'IC à FEVG préservée (HFpEF ≥ 50%)',
        };
    }
}
