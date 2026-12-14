<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Activitylog\Models\Activity;

class ActivityLogController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $event = (string) $request->query('event', '');

        $logs = Activity::query()
            ->with('causer:id,name,email')
            ->when($search !== '', function ($query) use ($search): void {
                $query->where('description', 'like', "%{$search}%")
                    ->orWhere('log_name', 'like', "%{$search}%");
            })
            ->when($event !== '' && $event !== 'all', fn ($q) => $q->where('event', $event))
            ->latest()
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Activity $activity): array => [
                'id' => $activity->id,
                'log_name' => $activity->log_name,
                'description' => $activity->description,
                'event' => $activity->event ?? 'info',
                'subject_type' => $activity->subject_type ? class_basename($activity->subject_type) : 'Système',
                'subject_id' => $activity->subject_id,
                'causer_name' => $activity->causer?->name ?? 'Système',
                'causer_email' => $activity->causer?->email ?? '',
                'created_at' => $activity->created_at?->format('d/m/Y H:i:s'),
            ]);

        return Inertia::render('Admin/ActivityLogs/Index', [
            'logs' => $logs,
            'filters' => [
                'search' => $search,
                'event' => $event ?: 'all',
            ],
        ]);
    }
}
