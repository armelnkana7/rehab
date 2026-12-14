<?php

namespace App\Http\Controllers\Cardiologist;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\PatientProfile;
use App\Notifications\DailyReminderNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class MessageController extends Controller
{
    public function store(Request $request, PatientProfile $patient): RedirectResponse
    {
        Gate::authorize('view', $patient);

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
        ]);

        Message::create([
            'patient_profile_id' => $patient->id,
            'sender_id' => $request->user()->id,
            'body' => $validated['body'],
        ]);

        $patient->loadMissing('user');
        if ($patient->user) {
            $patient->user->notify(new DailyReminderNotification(
                title: "Message de {$request->user()->name}",
                message: 'Votre cardiologue vous a envoyé un nouveau message sécurisé.',
                actionUrl: '/patient/messages',
            ));
        }

        return back()->with('success', 'Message envoyé au patient.');
    }
}
