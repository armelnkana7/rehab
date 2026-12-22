<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        $emergencyContext = null;
        if ($user && $user->hasRole(UserRole::Patient->value)) {
            $profile = $user->patientProfile()->with('cardiologist.user:id,name,phone')->first();
            if ($profile) {
                $emergencyContext = [
                    'emergency_contact_name' => $profile->emergency_contact_name,
                    'emergency_contact_phone' => $profile->emergency_contact_phone,
                    'cardiologist_name' => $profile->cardiologist?->user?->name,
                    'cardiologist_phone' => $profile->cardiologist?->user?->phone,
                ];
            }
        }

        return [
            ...parent::share($request),
            'appName' => config('app.name', 'Cardio Rehab'),
            'locale' => app()->getLocale(),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'username' => $user->username,
                    'email' => $user->email,
                    'phone' => $user->phone,
                    'email_verified_at' => $user->email_verified_at?->toIso8601String(),
                    'roles' => method_exists($user, 'getRoleNames') ? $user->getRoleNames()->values()->all() : [],
                    'permissions' => method_exists($user, 'getAllPermissions') ? $user->getAllPermissions()->pluck('name')->values()->all() : [],
                ] : null,
            ],
            'emergencyContext' => $emergencyContext,
            'flash' => [
                'success' => fn (): ?string => $request->session()->get('success'),
                'error' => fn (): ?string => $request->session()->get('error'),
                'warning' => fn (): ?string => $request->session()->get('warning'),
                'info' => fn (): ?string => $request->session()->get('info'),
            ],
            'ziggy' => fn (): array => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
        ];
    }
}
