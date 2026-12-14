<?php

namespace App\Http\Controllers\Patient;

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
            ->map(fn ($n): array => [
                'id' => $n->id,
                'title' => $n->data['title'] ?? 'Notification',
                'message' => $n->data['message'] ?? '',
                'priority' => $n->data['priority'] ?? 'info',
                'action_url' => $n->data['action_url'] ?? null,
                'read_at' => $n->read_at?->format('d/m/Y H:i'),
                'created_at' => $n->created_at?->format('d/m/Y H:i'),
            ])
            ->all();

        return Inertia::render('Patient/Notifications/Index', [
            'notifications' => $notifications,
            'unreadNotificationsCount' => $request->user()->unreadNotifications()->count(),
        ]);
    }

    public function markAllRead(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications->markAsRead();

        return back()->with('success', 'Toutes vos notifications ont été marquées comme lues.');
    }
}
