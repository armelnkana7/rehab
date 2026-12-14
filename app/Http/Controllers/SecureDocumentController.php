<?php

namespace App\Http\Controllers;

use App\Models\MedicalDocument;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SecureDocumentController extends Controller
{
    public function download(Request $request, MedicalDocument $medicalDocument): StreamedResponse
    {
        Gate::authorize('view', $medicalDocument);

        $media = $medicalDocument->getFirstMedia('document');

        if (! $media) {
            abort(404, 'Document introuvable.');
        }

        activity('medical_document_access')
            ->causedBy($request->user())
            ->performedOn($medicalDocument)
            ->withProperties(['action' => 'download'])
            ->log('Consultation d’un document médical');

        return $media->toResponse($request);
    }
}
