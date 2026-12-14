<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PatientStatus;
use App\Http\Controllers\Controller;
use App\Models\CardiologistProfile;
use App\Models\Establishment;
use App\Models\PatientProfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PatientController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $status = (string) $request->query('status', '');

        $patients = PatientProfile::query()
            ->with([
                'user:id,name,email,phone,is_active',
                'cardiologist.user:id,name',
                'establishment:id,name',
                'medicalRecord:id,patient_profile_id,nyha_class,heart_failure_type',
            ])
            ->when($search !== '', function ($query) use ($search): void {
                $query->whereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"));
            })
            ->when($status !== '' && $status !== 'all', fn ($q) => $q->where('status', $status))
            ->latest()
            ->paginate(12)
            ->withQueryString()
            ->through(fn (PatientProfile $patient): array => [
                'id' => $patient->id,
                'name' => $patient->user?->name ?? '—',
                'email' => $patient->user?->email ?? '',
                'phone' => $patient->user?->phone ?? '',
                'status' => $patient->status?->value ?? 'active',
                'status_label' => $patient->status?->label() ?? 'Actif',
                'cardiologist_profile_id' => $patient->cardiologist_profile_id,
                'cardiologist_name' => $patient->cardiologist?->user?->name ?? 'Non attribué',
                'establishment_id' => $patient->establishment_id,
                'establishment_name' => $patient->establishment?->name ?? '—',
                'nyha_class' => $patient->medicalRecord?->nyha_class?->value,
                'heart_failure_type' => $patient->medicalRecord?->heart_failure_type?->value,
                'enrollment_date' => $patient->enrollment_date?->format('d/m/Y'),
            ]);

        return Inertia::render('Admin/Patients/Index', [
            'patients' => $patients,
            'filters' => [
                'search' => $search,
                'status' => $status ?: 'all',
            ],
            'cardiologists' => CardiologistProfile::query()
                ->with('user:id,name')
                ->get()
                ->map(fn (CardiologistProfile $c): array => [
                    'id' => $c->id,
                    'name' => $c->user?->name ?? "Cardiologue #{$c->id}",
                ])
                ->all(),
            'establishments' => Establishment::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'statuses' => collect(PatientStatus::cases())->map(fn (PatientStatus $s): array => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->all(),
        ]);
    }

    public function update(Request $request, PatientProfile $patient): RedirectResponse
    {
        $validated = $request->validate([
            'cardiologist_profile_id' => ['nullable', 'exists:cardiologist_profiles,id'],
            'establishment_id' => ['nullable', 'exists:establishments,id'],
            'status' => ['required', Rule::in(array_column(PatientStatus::cases(), 'value'))],
        ]);

        $patient->update($validated);

        return back()->with('success', 'L’affectation du patient a été mise à jour.');
    }
}
