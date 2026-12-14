<?php

namespace App\Http\Controllers\Cardiologist;

use App\Enums\AlertPriority;
use App\Enums\AlertStatus;
use App\Http\Controllers\Controller;
use App\Models\PatientAlert;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AlertController extends Controller
{
    public function index(Request $request): Response
    {
        $cardiologist = $request->user()->cardiologistProfile;

        if (! $cardiologist) {
            abort(403);
        }

        $status = (string) $request->query('status', '');
        $priority = (string) $request->query('priority', '');

        $alerts = PatientAlert::query()
            ->where(function ($query) use ($cardiologist): void {
                $query->where('cardiologist_profile_id', $cardiologist->id)
                    ->orWhereHas('patientProfile', fn ($p) => $p->where('cardiologist_profile_id', $cardiologist->id));
            })
            ->with(['patientProfile.user:id,name', 'resolvedBy:id,name'])
            ->when($status !== '' && $status !== 'all', fn ($q) => $q->where('status', $status))
            ->when($priority !== '' && $priority !== 'all', fn ($q) => $q->where('priority', $priority))
            ->orderByRaw("FIELD(priority, 'critical', 'high', 'medium', 'low')")
            ->latest()
            ->paginate(15)
            ->withQueryString()
            ->through(fn (PatientAlert $alert): array => [
                'id' => $alert->id,
                'patient_id' => $alert->patient_profile_id,
                'patient_name' => $alert->patientProfile?->user?->name ?? '—',
                'type_label' => $alert->type?->label() ?? 'Alerte',
                'priority' => $alert->priority?->value ?? 'medium',
                'priority_label' => $alert->priority?->label() ?? 'Modérée',
                'status' => $alert->status?->value ?? 'open',
                'status_label' => $alert->status?->label() ?? 'Ouverte',
                'title' => $alert->title,
                'message' => $alert->message,
                'cardiologist_comment' => $alert->cardiologist_comment ?? '',
                'action_taken' => $alert->action_taken ?? '',
                'resolved_by_name' => $alert->resolvedBy?->name,
                'resolved_at' => $alert->resolved_at?->format('d/m/Y H:i'),
                'created_at' => $alert->created_at?->format('d/m/Y H:i'),
            ]);

        return Inertia::render('Cardiologist/Alerts/Index', [
            'alerts' => $alerts,
            'filters' => [
                'status' => $status ?: 'all',
                'priority' => $priority ?: 'all',
            ],
            'statuses' => collect(AlertStatus::cases())->map(fn (AlertStatus $s): array => ['value' => $s->value, 'label' => $s->label()])->all(),
            'priorities' => collect(AlertPriority::cases())->map(fn (AlertPriority $p): array => ['value' => $p->value, 'label' => $p->label()])->all(),
        ]);
    }

    public function update(Request $request, PatientAlert $alert): RedirectResponse
    {
        Gate::authorize('update', $alert);

        $validated = $request->validate([
            'status' => ['required', Rule::in(array_column(AlertStatus::cases(), 'value'))],
            'cardiologist_comment' => ['nullable', 'string', 'max:2000'],
            'action_taken' => ['nullable', 'string', 'max:2000'],
        ]);

        $isResolved = $validated['status'] === AlertStatus::Resolved->value;

        $alert->update([
            'status' => $validated['status'],
            'cardiologist_comment' => $validated['cardiologist_comment'] ?? null,
            'action_taken' => $validated['action_taken'] ?? null,
            'resolved_by' => $isResolved ? $request->user()->id : null,
            'resolved_at' => $isResolved ? now() : null,
        ]);

        return back()->with('success', 'L’alerte clinique a été mise à jour.');
    }
}
