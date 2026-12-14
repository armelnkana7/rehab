<?php

use App\Enums\SessionStatus;
use App\Models\PlatformSetting;
use App\Models\ScheduledSession;
use App\Notifications\DailyReminderNotification;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('cardio:send-session-reminders', function (): void {
    if (! (bool) PlatformSetting::getValue('notifications.session_reminders_enabled', true)) {
        return;
    }

    $todaySessions = ScheduledSession::query()
        ->whereDate('scheduled_date', now()->toDateString())
        ->where('status', SessionStatus::Scheduled)
        ->with('patientProfile.user')
        ->get();

    foreach ($todaySessions as $session) {
        $user = $session->patientProfile?->user;
        if ($user) {
            $user->notify(new DailyReminderNotification(
                title: 'Séance prévue aujourd’hui',
                message: "N’oubliez pas votre séance « {$session->title} » ({$session->estimated_duration_minutes} min).",
                actionUrl: "/patient/program/sessions/{$session->id}",
            ));
        }
    }

    $this->info("Rappels envoyés pour {$todaySessions->count()} séance(s).");
})->purpose('Envoyer les rappels quotidiens de séances aux patients');

Schedule::command('cardio:send-session-reminders')->dailyAt('08:30');
Schedule::command('backup:clean')->dailyAt('01:00');
Schedule::command('backup:run')->dailyAt('01:30');
Schedule::command('health:check')->everyFiveMinutes();
