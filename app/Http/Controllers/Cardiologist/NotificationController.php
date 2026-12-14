<?php

namespace App\Http\Controllers\Cardiologist;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function index(Request $request): Response
    {
        $notifications = $request->user()
            ->notifications()
            ->latest()
            ->limit(40)
            ->get()
            ->map(fn ($notification): array => [
                'id' => $notification->id,
                'title' => $notification->data['title'] ?? 'Notification clinique',
                'message' => $notification->data['message'] ?? '',
                'priority' => $notification->data['priority'] ?? 'info',
                'action_url' => $notification->data['action_url'] ?? null,
                'read_at' => $notification->read_at?->format('d/m/Y H:i'),
                'created_at' => $notification->created_at?->format('d/m/Y H:i'),
            ])
            ->all();

        return Inertia::render('Cardiologist/Notifications/Index', [
            'notifications' => $notifications,
        ]);
    }

    public function markAllRead(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications->markAsRead();

        return back()->with('success', 'Toutes les notifications ont été marquées comme lues.');
    }
}
