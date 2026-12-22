<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <title>Bilan Clinique — {{ $patient['participant_code'] }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #0F172A; line-height: 1.45; }
        .header { border-bottom: 2px solid #0EA5E9; padding-bottom: 10px; margin-bottom: 16px; }
        .title { font-size: 16px; font-weight: bold; color: #0C4A6E; margin: 0; }
        .sub { font-size: 10px; color: #64748B; margin-top: 3px; }
        .section { margin-top: 14px; }
        .section-title { font-size: 11px; font-weight: bold; color: #0C4A6E; text-transform: uppercase; border-bottom: 1px solid #E2E8F0; padding-bottom: 4px; margin-bottom: 8px; }
        .box { background: #F4F9FF; border: 1px solid #BAE6FD; border-radius: 6px; padding: 10px; }
        table { width: 100%; border-collapse: collapse; margin-top: 6px; }
        th, td { border: 1px solid #E2E8F0; padding: 6px 8px; text-align: left; font-size: 10px; }
        th { background: #F0F9FF; color: #0C4A6E; font-weight: bold; }
        .footer { margin-top: 24px; border-top: 1px solid #E2E8F0; padding-top: 8px; font-size: 9px; color: #64748B; text-align: center; }
    </style>
</head>
<body>
    <div class="header">
        <p class="title">Cardio Rehab — Bilan de Télé-Réadaptation Cardiovasculaire</p>
        <p class="sub">{{ $patient['establishment_name'] }} | Médecin : {{ $patient['cardiologist_name'] }} | Période : {{ $periodLabel }} | Généré le {{ $generatedAt }}</p>
    </div>

    <div class="box">
        <strong>Participant :</strong> {{ $patient['name'] }} ({{ $patient['participant_code'] }}) —
        Né(e) le {{ $patient['date_of_birth'] ?? '—' }} {{ $patient['age'] ? "({$patient['age']} ans)" : '' }}<br>
        <strong>Profil IC :</strong> {{ $clinical['heart_failure_label'] }} | {{ $clinical['nyha_label'] }} | FEVG : {{ $clinical['lvef_percentage'] ?? '—' }}%
    </div>

    <div class="section">
        <div class="section-title">Synthèse des 30 derniers jours</div>
        <table>
            <tr>
                <th>Observance</th>
                <th>Séances réalisées</th>
                <th>Borg moyen</th>
                <th>TA / FC moy.</th>
            </tr>
            <tr>
                <td>{{ $summary['adherence'] }}%</td>
                <td>{{ $summary['sessions_count'] }} ({{ $summary['total_minutes'] }} min)</td>
                <td>{{ $summary['avg_borg'] !== null ? $summary['avg_borg'].'/20' : '—' }}</td>
                <td>{{ $summary['avg_systolic'] ? $summary['avg_systolic'].'/'.$summary['avg_diastolic'].' mmHg' : '—' }} | FC {{ $summary['avg_hr'] ?? '—' }} bpm</td>
            </tr>
        </table>
    </div>

    <div class="section">
        <div class="section-title">Traitements en cours</div>
        @if(count($clinical['treatments']) === 0)
            <p>Aucun traitement renseigné.</p>
        @else
            <table>
                <tr><th>Molécule</th><th>Dosage</th><th>Posologie</th></tr>
                @foreach($clinical['treatments'] as $t)
                    <tr><td>{{ $t['name'] }}</td><td>{{ $t['dosage'] }}</td><td>{{ $t['frequency'] }}</td></tr>
                @endforeach
            </table>
        @endif
    </div>

    <div class="section">
        <div class="section-title">Alertes cliniques sur la période ({{ count($alerts) }})</div>
        @if(count($alerts) === 0)
            <p>Aucune alerte signalée.</p>
        @else
            <table>
                <tr><th>Date</th><th>Alerte</th><th>Priorité</th><th>Statut</th><th>Action</th></tr>
                @foreach($alerts as $a)
                    <tr>
                        <td>{{ $a['created_at'] }}</td>
                        <td>{{ $a['title'] }}</td>
                        <td>{{ $a['priority_label'] }}</td>
                        <td>{{ $a['status_label'] }}</td>
                        <td>{{ $a['action_taken'] ?? '—' }}</td>
                    </tr>
                @endforeach
            </table>
        @endif
    </div>

    <div class="footer">
        Document médical confidentiel — Plateforme Cardio Rehab.
    </div>
</body>
</html>
