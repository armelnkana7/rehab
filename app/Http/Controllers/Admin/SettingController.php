<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PlatformSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function index(): Response
    {
        $settings = PlatformSetting::query()
            ->orderBy('group')
            ->orderBy('key')
            ->get()
            ->map(fn (PlatformSetting $setting): array => [
                'id' => $setting->id,
                'key' => $setting->key,
                'value' => $setting->value,
                'group' => $setting->group,
                'type' => $setting->type,
                'description' => $setting->description,
            ])
            ->all();

        return Inertia::render('Admin/Settings/Index', [
            'settings' => $settings,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'settings' => ['required', 'array'],
            'settings.*.key' => ['required', 'string', 'exists:platform_settings,key'],
            'settings.*.value' => ['nullable', 'string', 'max:500'],
        ]);

        foreach ($validated['settings'] as $item) {
            PlatformSetting::query()
                ->where('key', $item['key'])
                ->update([
                    'value' => $item['value'] ?? '',
                    'updated_by' => $request->user()->id,
                ]);
        }

        return back()->with('success', 'Les paramètres globaux ont été enregistrés.');
    }
}
