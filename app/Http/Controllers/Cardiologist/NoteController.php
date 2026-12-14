<?php

namespace App\Http\Controllers\Cardiologist;

use App\Enums\MedicalNoteCategory;
use App\Http\Controllers\Controller;
use App\Models\MedicalNote;
use App\Models\PatientProfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class NoteController extends Controller
{
    public function store(Request $request, PatientProfile $patient): RedirectResponse
    {
        Gate::authorize('view', $patient);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string', 'max:4000'],
            'category' => ['required', Rule::in(array_column(MedicalNoteCategory::cases(), 'value'))],
            'is_visible_to_patient' => ['boolean'],
        ]);

        MedicalNote::create([
            'patient_profile_id' => $patient->id,
            'author_id' => $request->user()->id,
            'title' => $validated['title'],
            'content' => $validated['content'],
            'category' => $validated['category'],
            'is_visible_to_patient' => $validated['is_visible_to_patient'] ?? false,
        ]);

        return back()->with('success', 'La note médicale a été enregistrée.');
    }

    public function destroy(MedicalNote $note): RedirectResponse
    {
        Gate::authorize('delete', $note);

        $note->delete();

        return back()->with('success', 'La note médicale a été supprimée.');
    }
}
