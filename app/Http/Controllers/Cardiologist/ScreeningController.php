<?php

namespace App\Http\Controllers\Cardiologist;

use App\Http\Controllers\Controller;
use App\Models\PatientProfile;
use App\Models\ScreeningLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ScreeningController extends Controller
{
    public function index(Request $request): Response
    {
        $site = (string) $request->query('site', 'all');

        $logs = ScreeningLog::query()
            ->with('patientProfile:id,participant_code')
            ->when($site !== 'all', fn ($q) => $q->where('site', $site))
            ->latest('screened_at')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (ScreeningLog $log): array => [
                'id' => $log->id,
                'site' => $log->site,
                'screening_number' => $log->screening_number,
                'screened_at' => $log->screened_at->format('d/m/Y'),
                'is_eligible' => $log->is_eligible,
                'is_solicited' => $log->is_solicited,
                'is_accepted' => $log->is_accepted,
                'participant_code' => $log->patientProfile?->participant_code,
                'non_inclusion_reason' => $log->non_inclusion_reason,
                'observations' => $log->observations,
            ]);

        $stats = [
            'total' => ScreeningLog::query()->count(),
            'eligible' => ScreeningLog::query()->where('is_eligible', true)->count(),
            'solicited' => ScreeningLog::query()->where('is_solicited', true)->count(),
            'accepted' => ScreeningLog::query()->where('is_accepted', true)->count(),
        ];

        return Inertia::render('Cardiologist/Screening/Index', [
            'logs' => $logs,
            'stats' => $stats,
            'filters' => ['site' => $site],
            'patients' => PatientProfile::query()
                ->where('cardiologist_profile_id', $request->user()->cardiologistProfile?->id)
                ->get(['id', 'participant_code']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'site' => ['required', Rule::in(['HGY', 'HCY', 'CHUY'])],
            'screening_number' => ['required', 'string', 'max:30'],
            'screened_at' => ['required', 'date'],
            'is_eligible' => ['boolean'],
            'is_solicited' => ['boolean'],
            'is_accepted' => ['boolean'],
            'patient_profile_id' => ['nullable', 'exists:patient_profiles,id'],
            'non_inclusion_reason' => ['nullable', 'integer', 'min:1', 'max:8'],
            'observations' => ['nullable', 'string', 'max:1000'],
        ]);

        ScreeningLog::create($validated + ['recorded_by' => $request->user()->id]);

        return back()->with('success', 'Entrée de screening enregistrée.');
    }
}
