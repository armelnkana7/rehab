<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsurePatientConsentAccepted
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (
            $user !== null
            && $user->hasRole(UserRole::Patient->value)
            && $user->consent_accepted_at === null
            && ! $request->routeIs('patient.consent.*')
        ) {
            return redirect()->route('patient.consent.show');
        }

        return $next($request);
    }
}
