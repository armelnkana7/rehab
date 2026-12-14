<?php

namespace App\Http\Controllers\Cardiologist;

use App\Enums\MedicalDocumentCategory;
use App\Http\Controllers\Controller;
use App\Models\MedicalDocument;
use App\Models\PatientProfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class DocumentController extends Controller
{
    public function store(Request $request, PatientProfile $patient): RedirectResponse
    {
        Gate::authorize('view', $patient);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', Rule::in(array_column(MedicalDocumentCategory::cases(), 'value'))],
            'document_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'is_visible_to_patient' => ['boolean'],
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'max:10240'],
        ]);

        $document = MedicalDocument::create([
            'patient_profile_id' => $patient->id,
            'uploaded_by' => $request->user()->id,
            'title' => $validated['title'],
            'category' => $validated['category'],
            'document_date' => $validated['document_date'] ?? now()->toDateString(),
            'notes' => $validated['notes'] ?? null,
            'is_visible_to_patient' => $validated['is_visible_to_patient'] ?? true,
        ]);

        $document->addMediaFromRequest('file')->toMediaCollection('document', 'medical');

        return back()->with('success', 'Le document médical a été ajouté en stockage privé sécurisé.');
    }

    public function destroy(MedicalDocument $document): RedirectResponse
    {
        Gate::authorize('delete', $document);

        $document->delete();

        return back()->with('success', 'Le document médical a été supprimé.');
    }
}
