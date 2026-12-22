<?php

namespace App\Http\Controllers\Patient;

use App\Http\Controllers\Controller;
use App\Models\AcceptabilitySurvey;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AcceptabilitySurveyController extends Controller
{
    public function show(Request $request): Response
    {
        $user = $request->user();
        $patient = $user->patientProfile;

        if (! $patient) {
            abort(403);
        }

        $survey = $patient->acceptabilitySurvey;

        return Inertia::render('Patient/Acceptability/Index', [
            'survey' => $survey ? [
                'ease_of_use' => $survey->ease_of_use,
                'clarity_of_instructions' => $survey->clarity_of_instructions,
                'exercise_accessibility' => $survey->exercise_accessibility,
                'overall_satisfaction' => $survey->overall_satisfaction,
                'perceived_usefulness' => $survey->perceived_usefulness,
                'would_continue' => $survey->would_continue,
                'technical_difficulties' => $survey->technical_difficulties ?? '',
                'comments' => $survey->comments ?? '',
                'submitted_at' => $survey->submitted_at->format('d/m/Y H:i'),
            ] : null,
            'unreadNotificationsCount' => $user->unreadNotifications()->count(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $patient = $request->user()->patientProfile;

        if (! $patient) {
            abort(403);
        }

        $validated = $request->validate([
            'ease_of_use' => ['required', 'integer', 'min:1', 'max:5'],
            'clarity_of_instructions' => ['required', 'integer', 'min:1', 'max:5'],
            'exercise_accessibility' => ['required', 'integer', 'min:1', 'max:5'],
            'overall_satisfaction' => ['required', 'integer', 'min:1', 'max:5'],
            'perceived_usefulness' => ['required', 'integer', 'min:1', 'max:5'],
            'would_continue' => ['required', 'boolean'],
            'technical_difficulties' => ['nullable', 'string', 'max:2000'],
            'comments' => ['nullable', 'string', 'max:2000'],
        ]);

        AcceptabilitySurvey::updateOrCreate(
            ['patient_profile_id' => $patient->id],
            $validated + ['submitted_at' => now()],
        );

        return back()->with('success', 'Merci ! Votre questionnaire d’acceptabilité a été enregistré.');
    }
}
