<?php

namespace App\Http\Controllers\Patient;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Notifications\DailyReminderNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MessageController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $patient = $user->patientProfile()->with('cardiologist.user:id,name,email')->first();

        if (! $patient) {
            abort(403);
        }

        // Marquer comme lus les messages reçus du cardiologue
        Message::query()
            ->where('patient_profile_id', $patient->id)
            ->where('sender_id', '!=', $user->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        $messages = Message::query()
            ->where('patient_profile_id', $patient->id)
            ->with('sender:id,name')
            ->orderBy('created_at')
            ->limit(100)
            ->get()
            ->map(fn (Message $m): array => [
                'id' => $m->id,
                'body' => $m->body,
                'sender_name' => $m->sender?->name ?? 'Équipe médicale',
                'is_mine' => $m->sender_id === $user->id,
                'read_at' => $m->read_at?->format('d/m/Y H:i'),
                'created_at' => $m->created_at?->format('d/m/Y H:i'),
            ])
            ->all();

        return Inertia::render('Patient/Messages/Index', [
            'cardiologistName' => $patient->cardiologist?->user?->name ?? 'Votre cardiologue référent',
            'messages' => $messages,
            'unreadNotificationsCount' => $user->unreadNotifications()->count(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();
        $patient = $user->patientProfile()->with('cardiologist.user')->first();

        if (! $patient) {
            abort(403);
        }

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
        ]);

        Message::create([
            'patient_profile_id' => $patient->id,
            'sender_id' => $user->id,
            'body' => $validated['body'],
        ]);

        if ($patient->cardiologist?->user) {
            $patient->cardiologist->user->notify(new DailyReminderNotification(
                title: "Nouveau message de {$user->name}",
                message: 'Vous avez reçu un nouveau message sécurisé de votre patient.',
                actionUrl: "/cardiologist/patients/{$patient->id}",
            ));
        }

        return back()->with('success', 'Votre message sécurisé a été envoyé.');
    }
}
