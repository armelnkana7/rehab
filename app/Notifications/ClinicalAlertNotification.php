<?php

namespace App\Notifications;

use App\Models\PatientAlert;
use App\Models\PatientProfile;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ClinicalAlertNotification extends Notification
{
    use Queueable;

    public function __construct(
        public PatientAlert $alert,
        public PatientProfile $patient,
        public bool $forPatient = false,
    ) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $actionUrl = $this->forPatient
            ? url('/patient/notifications')
            : url("/cardiologist/patients/{$this->patient->id}");

        $mail = (new MailMessage)
            ->subject("[Cardio Rehab] {$this->alert->title}")
            ->greeting("Bonjour {$notifiable->name},");

        if ($this->forPatient) {
            $mail->line('Une mesure ou un symptôme que vous venez d’enregistrer nécessite une attention particulière.')
                ->line('Votre cardiologue référent a été informé automatiquement.')
                ->line('En cas de douleur thoracique ou de malaise aigu, contactez immédiatement le 119 (SAMU Cameroun).');
        } else {
            $mail->line("Une alerte de priorité {$this->alert->priority?->label()} a été générée pour le dossier patient #{$this->patient->id}.")
                ->line("Motif : {$this->alert->title}")
                ->action('Consulter le dossier patient', $actionUrl);
        }

        return $mail;
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'alert_id' => $this->alert->id,
            'patient_id' => $this->patient->id,
            'title' => $this->forPatient
                ? 'Attention requise — Alerte transmise à votre cardiologue'
                : "{$this->patient->user?->name} : {$this->alert->title}",
            'message' => $this->alert->message,
            'priority' => $this->alert->priority?->value ?? 'high',
            'action_url' => $this->forPatient
                ? '/patient/daily-tracking'
                : "/cardiologist/patients/{$this->patient->id}",
        ];
    }
}
