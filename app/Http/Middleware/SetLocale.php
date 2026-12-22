<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $locale = $user?->locale ?? $request->session()->get('app_locale', config('app.locale', 'fr'));

        if (! in_array($locale, ['fr', 'en'], true)) {
            $locale = 'fr';
        }

        App::setLocale($locale);

        return $next($request);
    }
}
